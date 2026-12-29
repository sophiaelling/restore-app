// Layout follows the poster's region figure. Order is screen order: top row, then bottom row.
window.BodyDiagram = function (root) {
  var views = [
    { title: 'Front', cells: [['R2', 'Right upper'], ['R1', 'Left upper'], ['R4', 'Right lower'], ['R3', 'Left lower']] },
    { title: 'Back', cells: [['R5', 'Left upper'], ['R6', 'Right upper'], ['R7', 'Left lower'], ['R8', 'Right lower']] }
  ];
  root.className = 'views';
  views.forEach(function (v) {
    var box = document.createElement('div');
    box.innerHTML = '<div>' + v.title + '</div><div class="torso">' + v.cells.map(function (c) {
      var n = c[0].slice(1);
      return '<button type="button" data-id="' + c[0] + '" aria-pressed="false" aria-label="Region ' + n + ', ' +
        v.title.toLowerCase() + ', ' + c[1].toLowerCase() + '"><b>' + n + '</b><br><small>' + c[1] + '</small></button>';
    }).join('') + '</div>';
    root.appendChild(box);
  });
  root.addEventListener('click', function (e) {
    var b = e.target.closest('button');
    if (b) b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') !== 'true');
  });
  return {
    selected: function () {
      return Array.from(root.querySelectorAll('[aria-pressed=true]'), function (b) { return b.dataset.id; }).sort();
    },
    set: function (ids) {
      root.querySelectorAll('button').forEach(function (b) { b.setAttribute('aria-pressed', ids.indexOf(b.dataset.id) > -1); });
    }
  };
};
