// Printed materials and offline exports must point to production, even on file://.
const site = "https://rusyarusyarusya.github.io/globusarenda/";
export function publicLink(id, zone) {
  if (id === "globus") return site;
  return site + "#project-" + id + (zone ? "/plan/" + (id==="magnum-1"?zone.area:zone.id) : "");
}
