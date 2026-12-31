document.fonts.load("64px Mochiy").catch(()=>{}).then(()=>{
  makeDesk();
  setGrid(Duel.start(0));
  renderer.render(scene,camera);
  window.ready=true;
});
