'use strict';
// Meta staat alleen https-adressen toe om na het inloggen naar terug te sturen. Deze pagina stuurt het
// antwoord (alleen code, state en een eventuele foutmelding) door naar Kliplab op je eigen pc.
// Er gaat niets naar deze website of naar iemand anders: alles blijft in je browser en op je pc.
(function () {
  var in_ = new URLSearchParams(window.location.search);
  var uit = new URLSearchParams();
  ['code', 'state', 'error', 'error_reason', 'error_description'].forEach(function (k) {
    if (in_.has(k)) { uit.set(k, in_.get(k)); }
  });
  if (!uit.has('code') && !uit.has('error')) {
    document.getElementById('melding').textContent = 'Er kwam geen antwoord van Facebook mee. Probeer het opnieuw vanuit Kliplab.';
    return;
  }
  var doel = 'http://localhost:53682/instagram/?' + uit.toString();
  var a = document.getElementById('verder');
  a.href = doel; a.hidden = false;
  window.location.replace(doel);
})();
