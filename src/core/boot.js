// Repair Atlas — power-on evaluation (simulated POST / firmware / OS hand-off).
// Pure function of the simulation state. Returns what a technician would observe plus the
// hardware inventory the simulated firmware and OS screens display.
//
// result.code:
//   noBoard | noPower            → nothing happens when the button is pressed (on = false)
//   thermalTrip                  → powers up, protection shuts it down (on = false)
//   noRam | ramUnseated | ramFault → powered, black screen, no POST
//   noBootDevice | noOS          → POST passes, firmware cannot find a bootable volume
//   os                           → boots the educational OS
// result.video = false means the system is running but the internal panel shows nothing.

export function evaluateBoot(sim) {
  const { model, state } = sim;
  const R = model.system.roles;
  const variant = sim.variant;
  const present = (id) => !!id && sim.isIn(id);
  const res = {
    code: 'os', on: true, post: true, video: true,
    source: null, warnings: [], notes: [],
    hw: { cpu: variant.cpu.name, gpu: null, ram: [], ramTotalGB: 0, ramSpeed: null, channels: 0, storage: [], battery: null, wlan: null, fans: [], thermal: 'ok' },
  };
  const fail = (code, patch) => Object.assign(res, { code, ...patch });

  // ---- power path ----
  if (!present(R.board)) return fail('noBoard', { on: false, post: false, video: false });
  const ac = state.power.charger && (!R.dcin || (present(R.dcin) && (!R.dcinConn || present(R.dcinConn))));
  const battPresent = present(R.battery);
  const battConnected = battPresent && present(R.battConn);
  res.hw.battery = { present: battPresent, connected: battConnected, charging: ac && battConnected };
  res.source = ac ? 'ac' : battConnected ? 'battery' : null;
  if (!res.source) return fail('noPower', { on: false, post: false, video: false });
  if (!battPresent) res.warnings.push('batteryMissing');
  else if (!battConnected) res.warnings.push('batteryDisconnected');

  // ---- cooling ----
  for (const fan of R.fans || []) {
    const inPlace = present(fan.part);
    const connected = inPlace && (!fan.conn || present(fan.conn));
    res.hw.fans.push({ part: fan.part, rotor: fan.rotor ?? 0, present: inPlace, connected });
  }
  if (R.heatsink && !present(R.heatsink)) return fail('thermalTrip', { on: false, post: false, video: false });
  const fanFault = res.hw.fans.some((f) => !f.connected);
  if (fanFault) res.warnings.push('fanFault');
  if (state.thermal.paste === 'clean' || state.thermal.paste === 'none') res.warnings.push('noPaste');
  else if (state.thermal.paste === 'disturbed') res.warnings.push('pasteDisturbed');
  if (state.thermal.dust) res.warnings.push('dust');
  res.hw.thermal = (fanFault || state.thermal.paste === 'clean' || state.thermal.paste === 'none') ? 'critical'
    : (state.thermal.paste === 'disturbed' || state.thermal.dust) ? 'elevated' : 'ok';

  // ---- memory ----
  let unseated = 0; let faulty = 0;
  for (const slot of R.ram || []) {
    const item = sim.itemOf(slot.part);
    const inSlot = present(slot.part) && !!item;
    const seated = inSlot && (slot.latches || []).every((l) => present(l));
    const good = seated && !item.faulty;
    if (inSlot && !seated) unseated++;
    if (seated && item.faulty) faulty++;
    res.hw.ram.push({ part: slot.part, item: inSlot ? item.id : null, seated, detected: good, sizeGB: good ? item.sizeGB : 0, speed: good ? item.speed : null });
  }
  const detected = res.hw.ram.filter((m) => m.detected);
  if (!detected.length) {
    return fail(faulty ? 'ramFault' : unseated ? 'ramUnseated' : 'noRam', { post: false, video: false });
  }
  if (unseated) res.warnings.push('ramUnseated');
  if (faulty) res.warnings.push('ramFault');
  res.hw.ramTotalGB = detected.reduce((sum, m) => sum + m.sizeGB, 0);
  res.hw.ramSpeed = Math.min(model.system.ramMaxSpeed, ...detected.map((m) => m.speed));
  if (detected.some((m) => m.speed > res.hw.ramSpeed || m.speed < model.system.ramMaxSpeed)) res.notes.push('ramSpeedLimited');
  res.hw.channels = detected.length;
  res.hw.gpu = detected.length >= 2 ? variant.cpu.gpuDual : variant.cpu.gpuSingle;
  if (detected.length < 2 && variant.cpu.gpuDual !== variant.cpu.gpuSingle) res.notes.push('singleChannel');
  if (res.hw.ramTotalGB > model.system.ramOfficialMaxGB) res.notes.push('ramAboveOfficial');

  // ---- display / input ----
  if (R.display && (!present(R.display) || (R.displayConn && !present(R.displayConn)))) { res.video = false; res.warnings.push('noInternalDisplay'); }
  if (R.keyboardConn && !present(R.keyboardConn)) res.warnings.push('keyboardNotDetected');
  if (R.backlightConn && !present(R.backlightConn)) res.warnings.push('backlightDisconnected');
  if (R.ioBoard && (!present(R.ioBoard.part) || R.ioBoard.conns.some((c) => !present(c)))) res.warnings.push('ioBoardMissing');
  if (state.rtcLost) res.notes.push('rtcReset');
  if (R.touchpad && (!present(R.touchpad) || (R.touchpadConn && !present(R.touchpadConn)))) res.warnings.push('touchpadNotDetected');
  if (R.rtc && (!present(R.rtc) || (R.rtcConn && !present(R.rtcConn)))) res.warnings.push('rtcLost');

  // ---- wireless / audio ----
  const wlanItem = R.wlan ? sim.itemOf(R.wlan) : null;
  if (R.wlan) {
    const card = present(R.wlan) && !!wlanItem;
    const works = card && !wlanItem.unsupported;
    if (works && wlanItem.unverified) res.notes.push('wlanUnverified');
    const antennas = (R.antennas || []).filter((a) => present(a)).length;
    res.hw.wlan = { present: card, item: card ? wlanItem.id : null, works, antennas, antennaTotal: (R.antennas || []).length };
    if (!card) res.warnings.push('wlanMissing');
    else if (!works) res.warnings.push('wlanUnsupported');
    else if (antennas < (R.antennas || []).length) res.warnings.push('antennaDisconnected');
  }
  if ((R.speakers || []).some((s) => !present(s.part) || (s.conn && !present(s.conn)))) res.warnings.push('speakerFault');

  // ---- storage ----
  for (const slot of R.storage || []) {
    const item = sim.itemOf(slot.part);
    const inSlot = present(slot.part) && !!item;
    const detectedDrive = inSlot && !item.undetected;
    const inst = state.fitted[slot.part];
    res.hw.storage.push({ part: slot.part, item: inSlot ? item.id : null, detected: detectedDrive, sizeGB: detectedDrive ? item.sizeGB : 0, os: detectedDrive && !!inst?.os, secured: inSlot && (!slot.screw || present(slot.screw)) });
    if (inSlot && !item.undetected && slot.screw && !present(slot.screw)) res.warnings.push('ssdLoose');
    if (inSlot && item.undetected) res.warnings.push('ssdUnsupported');
  }
  const drives = res.hw.storage.filter((d) => d.detected);
  if (!drives.length) return fail('noBootDevice');
  if (!drives.some((d) => d.os)) return fail('noOS');
  return res;
}

/** Warning codes that keep a diagnostic scenario "unsolved" are all of them; notes are informational only. */
export const BOOT_CODES = ['noBoard', 'noPower', 'thermalTrip', 'noRam', 'ramUnseated', 'ramFault', 'noBootDevice', 'noOS', 'os'];
export const BOOT_WARNINGS = ['batteryMissing', 'batteryDisconnected', 'fanFault', 'noPaste', 'pasteDisturbed', 'dust', 'ramUnseated', 'ramFault',
  'noInternalDisplay', 'keyboardNotDetected', 'backlightDisconnected', 'ioBoardMissing', 'touchpadNotDetected', 'rtcLost', 'wlanMissing', 'wlanUnsupported', 'antennaDisconnected', 'speakerFault', 'ssdLoose', 'ssdUnsupported'];
export const BOOT_NOTES = ['ramSpeedLimited', 'singleChannel', 'ramAboveOfficial', 'rtcReset', 'wlanUnverified'];
