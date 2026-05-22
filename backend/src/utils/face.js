function euclideanDistance(a, b) {
  if (!Array.isArray(a) || !Array.isArray(b) || a.length !== b.length) {
    return Number.POSITIVE_INFINITY;
  }

  let sum = 0;
  for (let i = 0; i < a.length; i++) {
    const diff = Number(a[i]) - Number(b[i]);
    sum += diff * diff;
  }
  return Math.sqrt(sum);
}

function findBestMatch(inputDescriptor, profiles) {
  let best = null;
  let bestDistance = Number.POSITIVE_INFINITY;

  for (const profile of profiles) {
    const saved = JSON.parse(profile.descriptor_json);
    const distance = euclideanDistance(inputDescriptor, saved);
    if (distance < bestDistance) {
      bestDistance = distance;
      best = profile;
    }
  }

  const threshold = Number(process.env.FACE_MATCH_THRESHOLD || 0.55);

  if (!best || bestDistance > threshold) {
    return { matched: false, distance: bestDistance, threshold };
  }

  return { matched: true, profile: best, distance: bestDistance, threshold };
}

module.exports = { euclideanDistance, findBestMatch };
