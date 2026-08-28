/* Boot */
(function () {
  const canvas = document.getElementById('game');
  if (!canvas) throw new Error('Missing #game canvas');
  Game.boot(canvas);
})();
