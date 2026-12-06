// From designs/website/letters.html (scripts/port-designs.py). Edit the design, not this file.
  // Back from the confirm link (letter-confirm sends people here): say so where the form is.
  (function () {
    var j = new URLSearchParams(location.search).get('joined'); if (j === null) return;
    var f = document.querySelector('.final'), h = f.querySelector('h2'), lead = f.querySelector('.lead');
    if (j === '1') { h.textContent = 'You\u2019re on the list.'; lead.textContent = 'The next letter comes next month. Thank you for reading.'; f.querySelector('.join').remove(); }
    else { lead.textContent = 'That confirm link has expired or was already used. Try again below.'; }
    f.scrollIntoView();
  })();
