// Keep search terms in the fragment and never forward tracking parameters.
export function galleryLink(origin:string, query:string, compact:boolean) {
  const link=new URL("/projects",origin);
  link.hash=new URLSearchParams({gallery:compact?"index":"cards",q:query.trim().slice(0,120)}).toString();
  return link.href;
}
export function gallerySelection(hash:string) {
  if(!hash.startsWith("#gallery="))return null;
  const params=new URLSearchParams(hash.slice(1));
  const mode=params.get("gallery");
  if(mode!=="index"&&mode!=="cards")return null;
  return {compact:mode==="index",query:(params.get("q")||"").slice(0,120)};
}
