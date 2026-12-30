#!/usr/bin/env bash
# Bewaker van freddydenhaan.com: controleert of de site veilig en onveranderd is.
# Draait dag en nacht via GitHub Actions (.github/workflows/bewaker.yml).
# Uitvoer: rapport.md. Exitcode 0 = alles goed, 1 = er is een probleem.
set -u
SITE="https://freddydenhaan.com"
HOST="freddydenhaan.com"
RAPPORT="${RAPPORT:-rapport.md}"
fouten=0; waarschuwingen=0
: > "$RAPPORT"
ok()    { echo "- OK: $1" >> "$RAPPORT"; echo "OK    $1"; }
fout()  { echo "- **PROBLEEM:** $1" >> "$RAPPORT"; echo "FOUT  $1"; fouten=$((fouten+1)); }
let_op(){ echo "- Let op: $1" >> "$RAPPORT"; echo "LET OP $1"; waarschuwingen=$((waarschuwingen+1)); }
code()  { curl -s -o /dev/null -w '%{http_code}' --max-time 20 "$1"; }

domein() {
  echo "## Domeinnaam" >> "$RAPPORT"
  exp=$(curl -s --max-time 20 "https://rdap.verisign.com/com/v1/domain/$HOST" | grep -oE '"eventAction":"expiration","eventDate":"[^"]+"' | grep -oE '[0-9]{4}-[0-9]{2}-[0-9]{2}')
  if [ -n "$exp" ]; then
    d=$(( ( $(date -d "$exp" +%s) - $(date +%s) ) / 86400 ))
    if [ "$d" -lt 30 ]; then fout "domeinnaam verloopt over $d dagen ($exp)"; else ok "domeinnaam geregistreerd tot $exp ($d dagen)"; fi
  else let_op "vervaldatum domeinnaam niet op te halen"; fi
}
afsluiten() {
  { echo; echo "**Samenvatting:** $fouten problemen, $waarschuwingen aandachtspunten. Gecontroleerd op $(TZ=Europe/Amsterdam date '+%d-%m-%Y %H:%M')."; } >> "$RAPPORT"
  echo "Problemen: $fouten, aandachtspunten: $waarschuwingen"
  [ "$fouten" -eq 0 ]
}

[ "${PROEF_ALARM:-}" = "true" ] && { echo "## Proef" >> "$RAPPORT"; fout "PROEF: dit is een testmelding van de bewaker (er is niets aan de hand)"; }
echo "## Bereikbaarheid" >> "$RAPPORT"
# Een korte storing is nog geen probleem: vijf keer proberen, met steeds meer tijd ertussen (samen ongeveer 8 minuten).
# Lukt het dan nog niet, dan een duidelijke melding in plaats van een lijst met tientallen gevolgen.
poging=1
for wacht in 30 60 120 240 0; do
  c=$(code "$SITE/"); reden=$?
  [ "$c" != "000" ] && break
  echo "poging $poging: geen antwoord (curl-fout $reden)"
  poging=$((poging+1))
  sleep "${WACHT:-$wacht}"
done
if [ "$c" = "000" ]; then
  case "$reden" in
    6)  waarom="de domeinnaam wordt niet gevonden";;
    7)  waarom="de server weigert de verbinding";;
    28) waarom="de server antwoordt niet op tijd";;
    35|60) waarom="de beveiligde verbinding (https) lukt niet";;
    *)  waarom="curl-fout $reden";;
  esac
  fout "de site is niet bereikbaar vanaf GitHub: $waarom (5 keer geprobeerd). Doet https://$HOST het op je telefoon wel, dan ligt het aan de verbinding tussen GitHub en TransIP en hoef je niets te doen. De andere controles zijn overgeslagen"
  domein
  afsluiten
  exit $?
fi
for p in / /kliplab/ /clip-poster/ /clip-poster/handleiding.html /clip-poster/privacy.html /clip-poster/voorwaarden.html /clip-poster/terug/instagram.html /clip-poster/terug/terug.js /style.css /app.js; do
  c=$(code "$SITE$p")
  if [ "$c" = "200" ]; then ok "$p werkt ($c)"; else fout "$p geeft $c in plaats van 200"; fi
done

c=$(code "$SITE/bestaat-niet-$(date +%s)")
if [ "$c" = "404" ]; then ok "een adres dat niet bestaat geeft 404"; else fout "een adres dat niet bestaat geeft $c in plaats van 404"; fi

# De downloadknop wijst naar de nieuwste release op GitHub. Staat daar geen Kliplab-Setup.exe in, dan is de knop dood.
echo "## Download van Kliplab" >> "$RAPPORT"
url=$(grep -oE 'https://github\.com/[^"]*/Kliplab-Setup\.exe' kliplab/index.html | head -1)
if [ -z "$url" ]; then fout "geen downloadknop gevonden op de Kliplab-pagina"
else
  # -L volgt de doorverwijzing, -r haalt alleen het begin op: de download telt dan niet onnodig mee in data.
  r=$(curl -sL -r 0-1 -o download.tmp -w '%{http_code}' --max-time 30 "$url")
  begin=$(head -c 2 download.tmp 2>/dev/null); rm -f download.tmp
  case "$r" in
    200|206) if [ "$begin" = "MZ" ]; then ok "de downloadknop geeft een Windows-programma"; else fout "de downloadknop geeft geen Windows-programma"; fi;;
    404) fout "de downloadknop is dood: Kliplab-Setup.exe zit niet in de nieuwste release op GitHub";;
    *) let_op "de download van Kliplab was niet te controleren (GitHub gaf $r)";;
  esac
fi

echo "## Versleuteling (https)" >> "$RAPPORT"
eind=$(echo | timeout 20 openssl s_client -connect "$HOST:443" -servername "$HOST" 2>/dev/null | openssl x509 -noout -enddate 2>/dev/null | cut -d= -f2)
if [ -n "$eind" ]; then
  dagen=$(( ( $(date -d "$eind" +%s) - $(date +%s) ) / 86400 ))
  if [ "$dagen" -lt 7 ]; then fout "SSL-certificaat verloopt over $dagen dagen ($eind)"
  elif [ "$dagen" -lt 20 ]; then let_op "SSL-certificaat verloopt over $dagen dagen (normaal vernieuwt TransIP dit vanzelf)"
  else ok "SSL-certificaat geldig, nog $dagen dagen"; fi
else fout "SSL-certificaat kon niet worden gelezen"; fi
if echo | timeout 20 openssl s_client -connect "$HOST:443" -servername "$HOST" -verify_return_error 2>/dev/null | grep -q 'Verify return code: 0'; then ok "certificaat wordt vertrouwd"; else fout "certificaat wordt niet vertrouwd door browsers"; fi
for v in tls1 tls1_1; do
  if echo | timeout 10 openssl s_client -connect "$HOST:443" -servername "$HOST" -$v 2>/dev/null | grep -q 'Cipher is [A-Z]'; then let_op "oude versleuteling ($v) staat nog aan"; else ok "oude versleuteling $v staat uit"; fi
done
r=$(curl -s -o /dev/null -w '%{http_code} %{redirect_url}' --max-time 20 "http://$HOST/")
case "$r" in 30[1278]\ https://*) ok "http stuurt door naar https";; *) fout "http stuurt niet door naar https ($r)";; esac
r=$(curl -s -o /dev/null -w '%{http_code} %{redirect_url}' --max-time 20 "https://www.$HOST/")
case "$r" in 30[1278]\ https://$HOST*|200\ *) ok "www werkt ($r)";; *) fout "www.$HOST werkt niet goed ($r)";; esac

echo "## Beveiligingsheaders" >> "$RAPPORT"
H=$(curl -sI --max-time 20 "$SITE/" | tr -d '\r')
for h in "strict-transport-security" "x-content-type-options: nosniff" "x-frame-options" "referrer-policy" "permissions-policy" "content-security-policy"; do
  if echo "$H" | grep -qi "^$h"; then ok "header $h"; else fout "header $h ontbreekt"; fi
done
if echo "$H" | grep -qiE '^(server: .*[0-9]|x-powered-by)'; then let_op "server verraadt softwareversie: $(echo "$H" | grep -iE '^(server|x-powered-by):' | head -2 | tr '\n' ' ')"; else ok "geen softwareversie zichtbaar"; fi

echo "## Geheime en verborgen bestanden" >> "$RAPPORT"
for p in /.git/HEAD /.git/config /.htaccess /.env /.github/workflows/deploy-transip.yml /bewaker/controle.sh /README.md /AGENT-TAKEN.md /index.php /phpinfo.php /wp-login.php; do
  c=$(code "$SITE$p")
  if [ "$c" = "200" ]; then fout "$p is openbaar te lezen"; else ok "$p niet bereikbaar ($c)"; fi
done
if curl -s --max-time 20 "$SITE/assets/" | grep -qi 'index of'; then fout "mappenoverzicht van /assets/ is zichtbaar"; else ok "geen mappenoverzicht"; fi

echo "## Inhoud onveranderd (tegen hacken/defacement)" >> "$RAPPORT"
leeftijd=$(( $(date +%s) - $(git log -1 --format=%ct) ))
if [ "$leeftijd" -lt 1200 ]; then let_op "laatste wijziging is net gepusht; vergelijken met GitHub wordt overgeslagen tot de upload klaar is"; fi
for f in index.html 404.html kliplab/index.html clip-poster/index.html clip-poster/handleiding.html clip-poster/privacy.html clip-poster/voorwaarden.html clip-poster/terug/instagram.html clip-poster/terug/terug.js style.css app.js; do
  [ "$leeftijd" -lt 1200 ] && continue
  verwacht=$(sha256sum "$f" | cut -c1-64)
  echt=$(curl -s --max-time 20 "$SITE/$f" | sha256sum | cut -c1-64)
  if [ "$verwacht" = "$echt" ]; then ok "$f is precies gelijk aan GitHub"; else fout "$f op de site wijkt af van GitHub (aangepast of nog niet bijgewerkt)"; fi
done
for f in index.html 404.html kliplab/index.html clip-poster/index.html clip-poster/handleiding.html clip-poster/privacy.html clip-poster/voorwaarden.html clip-poster/terug/instagram.html; do
  vreemd=$(curl -s --max-time 20 "$SITE/$f" | grep -oiE '<(script|iframe)[^>]*src="https?://[^"]*' | head -3)
  if [ -n "$vreemd" ]; then fout "$f laadt een script of frame van buiten: $vreemd"; else ok "$f laadt geen scripts van buiten"; fi
done
if [ -n "${LFTP_PASSWORD:-}" ] && command -v lftp >/dev/null; then
  lftp -c "set sftp:connect-program 'ssh -a -x -o StrictHostKeyChecking=accept-new'; set net:max-retries 2; set net:timeout 30; open --env-password -u freddydenhaancom sftp://fredeh.ssh.transip.me; find www" 2>/dev/null \
    | sed -n 's#^www/##p' | grep -v '/$' | grep -v '^$' | sort > op-server.txt
  git ls-files | grep -vE '^(\.git|\.github/|README\.md$|AGENT-TAKEN\.md$|bewaker/)' | sort > in-github.txt
  if [ -s op-server.txt ]; then
    extra=$(comm -23 op-server.txt in-github.txt | grep -v '^\.well-known/' | head -10)
    if [ -n "$extra" ]; then fout "onbekende bestanden op de server: $(echo $extra)"; else ok "geen onbekende bestanden op de server ($(wc -l < op-server.txt) bestanden)"; fi
  else let_op "bestandslijst van de server kon niet worden opgehaald"; fi
fi

domein
afsluiten
