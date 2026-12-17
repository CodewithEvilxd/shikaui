// Shared across independently loaded controls. Loading a second script
// reuses the typefaces without coupling the state of the two elements.
const ShikaUI=window.ShikaUI??={
 fonts:new Map(),
 font(name,url,desc){
  if(this.fonts.has(name))return
  const face=new FontFace(name,'url('+url+')',desc)
  this.fonts.set(name,face)
  document.fonts.add(face)
  face.load()
 },
 change(host,value){
  host.value=value
  host.dispatchEvent(new CustomEvent('change',{bubbles:true,detail:{value}}))
 }
}
