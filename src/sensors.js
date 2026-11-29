// Device orientation -> camera attitude in an East-North-Up world frame, with
// magnetic-declination correction (NOAA WMM2025) and user calibration.
import * as THREE from 'three';
import { D2R, R2D, norm180, norm360, clamp, store } from './util.js';

const Z = new THREE.Vector3(0, 0, 1);

export class Attitude {
  constructor() {
    this.q = new THREE.Quaternion();        // smoothed camera quaternion (world <- camera)
    this.target = new THREE.Quaternion();
    this.source = 'none';                    // 'absolute' | 'ios' | 'relative' | 'manual'
    this.declination = 0;                    // degrees east
    this.userOffset = store.get('yawOffset', 0); // degrees, from calibration
    this.iosOffset = null;                   // degrees, iOS alpha -> magnetic north
    this.compassAccuracy = null;
    this.manual = { az: 180, alt: 25 };
    this.lastEvent = 0;
    this.initialized = false;
    this.listeners = [];
    this.setManual(this.manual.az, this.manual.alt, true);
  }

  static needsPermission() { return typeof DeviceOrientationEvent !== 'undefined' && typeof DeviceOrientationEvent.requestPermission === 'function'; }
  static async requestPermission() {
    if (!Attitude.needsPermission()) return true;
    try { return (await DeviceOrientationEvent.requestPermission()) === 'granted'; } catch { return false; }
  }

  start() {
    const onAbs = (e) => { if (e.alpha == null) return; this.gotAbs = true; this.handle(e.alpha, e.beta, e.gamma, 'absolute'); };
    const onRel = (e) => {
      if (e.alpha == null) return;
      if (typeof e.webkitCompassHeading === 'number' && e.webkitCompassHeading >= 0) {
        // iOS: alpha is relative to an arbitrary start; webkitCompassHeading is the magnetic heading.
        // Euler alpha is unstable when the phone is held upright (gimbal lock), so instead compare the heading
        // with the azimuth of whichever device axis is close to horizontal, and only learn the offset in
        // well-conditioned poses. The gyro carries the view smoothly in between.
        this.compassAccuracy = e.webkitCompassAccuracy;
        const qd = new THREE.Quaternion().setFromEuler(new THREE.Euler(e.beta * D2R, e.gamma * D2R, e.alpha * D2R, 'ZXY'));
        const fwd = new THREE.Vector3(0, 0, -1).applyQuaternion(qd), top = new THREE.Vector3(0, 1, 0).applyQuaternion(qd);
        const axis = Math.abs(fwd.z) < 0.5 ? fwd : Math.abs(top.z) < 0.35 ? top : null;
        if (axis) {
          const off = norm360(e.webkitCompassHeading - Math.atan2(axis.x, axis.y) * R2D);
          this.iosOffset = this.iosOffset == null ? off : norm360(this.iosOffset + norm180(off - this.iosOffset) * 0.04);
        } else if (this.iosOffset == null) {
          this.iosOffset = norm360(-(e.webkitCompassHeading + e.alpha));
        }
        this.handle(e.alpha, e.beta, e.gamma, 'ios', this.iosOffset);
      } else if (e.absolute && !this.gotAbs) {
        this.handle(e.alpha, e.beta, e.gamma, 'absolute');
      } else if (!this.gotAbs) {
        this.handle(e.alpha, e.beta, e.gamma, 'relative');
      }
    };
    if ('ondeviceorientationabsolute' in window) window.addEventListener('deviceorientationabsolute', onAbs);
    window.addEventListener('deviceorientation', onRel);
  }

  screenAngle() {
    const a = (screen.orientation && typeof screen.orientation.angle === 'number') ? screen.orientation.angle : (window.orientation || 0);
    return a * D2R;
  }

  handle(alpha, beta, gamma, source, extraYaw = 0) {
    if (this.source === 'manual' && this.manualLocked) return;
    this.source = source; this.lastEvent = performance.now();
    // W3C: R = Rz(alpha) Rx(beta) Ry(gamma), device frame -> earth frame (x east, y magnetic north, z up)
    const qd = new THREE.Quaternion().setFromEuler(new THREE.Euler(beta * D2R, gamma * D2R, alpha * D2R, 'ZXY'));
    const yaw = (source === 'relative' ? this.userOffset : this.declination + this.userOffset) + extraYaw;
    const qw = new THREE.Quaternion().setFromAxisAngle(Z, -yaw * D2R); // rotate magnetic -> true north
    const qs = new THREE.Quaternion().setFromAxisAngle(Z, -this.screenAngle());
    this.target.copy(qw).multiply(qd).multiply(qs);
    if (!this.initialized) { this.q.copy(this.target); this.initialized = true; }
    this.listeners.forEach((f) => f());
  }

  get hasSensors() { return this.source !== 'none' && this.source !== 'manual' && performance.now() - this.lastEvent < 3000; }

  setManual(az, alt, silent) {
    this.manual.az = norm360(az); this.manual.alt = clamp(alt, -89.9, 89.9);
    const a = this.manual.alt * D2R, z = this.manual.az * D2R;
    const fwd = new THREE.Vector3(Math.cos(a) * Math.sin(z), Math.cos(a) * Math.cos(z), Math.sin(a));
    // Matrix4.lookAt builds a basis whose +Z points from target to eye, so the camera's -Z looks at fwd.
    this.target.setFromRotationMatrix(new THREE.Matrix4().lookAt(new THREE.Vector3(0, 0, 0), fwd, Z));
    if (!silent) { this.source = 'manual'; }
    if (!this.initialized || silent) { this.q.copy(this.target); }
    this.initialized = true;
  }

  tick(dt) {
    // Exponential smoothing; faster when the motion is large so it feels responsive.
    // Heavier smoothing for small jitter, quick response for real movement.
    const ang = this.q.angleTo(this.target);
    const rate = ang > 0.2 ? 30 : ang > 0.05 ? 14 : ang > 0.02 ? 8 : 4;
    const k = clamp(1 - Math.exp(-dt * rate), 0, 1);
    this.q.slerp(this.target, k);
  }

  forward() { return new THREE.Vector3(0, 0, -1).applyQuaternion(this.q); }
  viewAltAz() {
    const f = this.forward();
    return { alt: Math.asin(clamp(f.z, -1, 1)) * R2D, az: norm360(Math.atan2(f.x, f.y) * R2D) };
  }

  // Shift heading so that the object currently under the crosshair has its true azimuth.
  calibrateTo(objAz) {
    const view = this.viewAltAz();
    const delta = norm180(objAz - view.az);
    this.userOffset = norm180(this.userOffset + delta);
    store.set('yawOffset', this.userOffset);
    return delta;
  }
  nudge(deg) { this.userOffset = norm180(this.userOffset + deg); store.set('yawOffset', this.userOffset); }
  resetCalibration() { this.userOffset = 0; store.set('yawOffset', 0); }
}
