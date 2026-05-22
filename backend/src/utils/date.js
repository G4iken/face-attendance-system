function todayDate() {
  return new Date().toISOString().slice(0, 10);
}

function nowTime() {
  return new Date().toTimeString().slice(0, 8);
}

function timeToMinutes(time) {
  const [h, m] = time.split(':').map(Number);
  return h * 60 + m;
}

function computeHours(timeIn, timeOut) {
  if (!timeIn || !timeOut) return 0;
  const mins = timeToMinutes(timeOut) - timeToMinutes(timeIn);
  return Math.max(0, Math.round((mins / 60) * 100) / 100);
}

module.exports = { todayDate, nowTime, timeToMinutes, computeHours };
