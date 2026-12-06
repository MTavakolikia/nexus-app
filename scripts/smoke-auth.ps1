# Smoke test: public site, auth flow, route protection, API authorization.
$ErrorActionPreference = 'Stop'
$base = 'http://localhost:3100'
Add-Type -AssemblyName System.Net.Http

$ready = $false
for ($i = 0; $i -lt 80; $i++) {
  try {
    $r = Invoke-WebRequest "$base/api" -UseBasicParsing -TimeoutSec 2
    if ($r.StatusCode -eq 200) { $ready = $true; break }
  } catch {}
  Start-Sleep -Milliseconds 500
}
if (-not $ready) { Write-Output 'SERVER NOT READY'; exit 1 }
Write-Output 'server ready'
Write-Output ''

$pass = 0; $fail = 0
function Check($name, $cond, $extra = '') {
  if ($cond) { $script:pass++; Write-Output ("PASS  " + $name) }
  else { $script:fail++; Write-Output ("FAIL  " + $name + "  " + $extra) }
}

function New-Client {
  $h = [System.Net.Http.HttpClientHandler]::new()
  $h.AllowAutoRedirect = $false
  $h.UseCookies = $true
  $h.CookieContainer = [System.Net.CookieContainer]::new()
  return [System.Net.Http.HttpClient]::new($h)
}

function Get-Path($client, $path, $cookie = '') {
  if ($cookie) {
    $req = [System.Net.Http.HttpRequestMessage]::new([System.Net.Http.HttpMethod]::Get, "$base$path")
    $req.Headers.Add('Cookie', $cookie)
    $r = $client.SendAsync($req).Result
  } else {
    $r = $client.GetAsync("$base$path").Result
  }
  $b = $r.Content.ReadAsStringAsync().Result
  $loc = ''
  if ($null -ne $r.Headers.Location) { $loc = $r.Headers.Location.ToString() }
  return [pscustomobject]@{ Status = [int]$r.StatusCode; Location = $loc; Body = $b }
}

function Post-Json($client, $path, $obj) {
  $json = $obj | ConvertTo-Json -Depth 6 -Compress
  $c = [System.Net.Http.StringContent]::new($json, [System.Text.Encoding]::UTF8, 'application/json')
  $r = $client.PostAsync("$base$path", $c).Result
  $b = $r.Content.ReadAsStringAsync().Result
  return [pscustomobject]@{ Status = [int]$r.StatusCode; Body = $b }
}

$anon = New-Client

Write-Output '--- Public marketing pages ---'
$homePage = Get-Path $anon '/'
Check 'GET / -> 200' ($homePage.Status -eq 200) $homePage.Status
Check 'home has hero H1' ($homePage.Body -match 'Know what changed') 
Check 'home has features copy' ($homePage.Body -match 'Nine modules')
$features = Get-Path $anon '/features'
Check 'GET /features -> 200' ($features.Status -eq 200) $features.Status
Check 'features copy' ($features.Body -match 'Everything you need to operate')
$pricing = Get-Path $anon '/pricing'
Check 'GET /pricing -> 200' ($pricing.Status -eq 200) $pricing.Status
Check 'pricing copy' ($pricing.Body -match 'Start free')
$about = Get-Path $anon '/about'
Check 'GET /about -> 200' ($about.Status -eq 200) $about.Status
Check 'about copy' ($about.Body -match 'Principles we design against')
$contact = Get-Path $anon '/contact'
Check 'GET /contact -> 200' ($contact.Status -eq 200) $contact.Status
Check 'contact form copy' ($contact.Body -match 'engineering estate')
$security = Get-Path $anon '/security'
Check 'GET /security -> 200' ($security.Status -eq 200) $security.Status
Check 'security copy' ($security.Body -match 'Implemented controls')
$changelog = Get-Path $anon '/changelog'
Check 'GET /changelog -> 200' ($changelog.Status -eq 200) $changelog.Status
$privacy = Get-Path $anon '/legal/privacy'
Check 'GET /legal/privacy -> 200' ($privacy.Status -eq 200) $privacy.Status
$terms = Get-Path $anon '/legal/terms'
Check 'GET /legal/terms -> 200' ($terms.Status -eq 200) $terms.Status
$loginPage = Get-Path $anon '/login'
Check 'GET /login -> 200' ($loginPage.Status -eq 200) $loginPage.Status
Check 'login page copy' ($loginPage.Body -match 'Welcome back')
$signupPage = Get-Path $anon '/signup'
Check 'GET /signup -> 200' ($signupPage.Status -eq 200) $signupPage.Status
Check 'signup page copy' ($signupPage.Body -match 'Create your account')
Check 'login lists demo accounts' (($loginPage.Body -match 'viewer@acme.dev') -and ($loginPage.Body -match 'root@acme.dev'))

Write-Output ''
Write-Output '--- Route protection ---'
$staleLogin = Get-Path $anon '/login' 'nexus_session=stale-invalid-token'
Check 'stale cookie can still load /login' ($staleLogin.Status -eq 200) $staleLogin.Status
$staleDash = Get-Path $anon '/dashboard' 'nexus_session=stale-invalid-token'
Check 'stale cookie bounces /dashboard once' (($staleDash.Status -eq 302) -or ($staleDash.Status -eq 307)) $staleDash.Status
Check 'stale redirect targets /login' ($staleDash.Location -match '/login') $staleDash.Location
$dashAnon = Get-Path $anon '/dashboard'
Check 'anon /dashboard redirects' (($dashAnon.Status -eq 302) -or ($dashAnon.Status -eq 307)) $dashAnon.Status
Check 'redirect targets /login with next' (($dashAnon.Location -match '/login') -and ($dashAnon.Location -match 'next')) $dashAnon.Location
$apiAnon = Get-Path $anon '/api/services'
Check 'anon /api/services -> 401' ($apiAnon.Status -eq 401) $apiAnon.Status
$health = Get-Path $anon '/api'
Check 'health /api -> 200' ($health.Status -eq 200) $health.Status

Write-Output ''
Write-Output '--- Login and authenticated product ---'
$user = New-Client
$login = Post-Json $user '/api/auth/login' @{ email = 'mohammad@acme.dev'; password = 'nexus-demo'; remember = $true }
Check 'POST /api/auth/login -> 200' ($login.Status -eq 200) ($login.Status.ToString() + ' ' + $login.Body)
$session = Get-Path $user '/api/auth/session'
Check 'GET /api/auth/session -> 200' ($session.Status -eq 200) $session.Status
Check 'session identifies user' ($session.Body -match 'mohammad@acme.dev')
$dash = Get-Path $user '/dashboard'
Check 'auth /dashboard -> 200' ($dash.Status -eq 200) $dash.Status
Check 'dashboard renders product hero' ($dash.Body -match 'Build, ship and observe')
$servicesApi = Get-Path $user '/api/services'
Check 'auth /api/services -> 200' ($servicesApi.Status -eq 200) $servicesApi.Status
$settings = Get-Path $user '/dashboard/settings'
Check 'auth /dashboard/settings -> 200' ($settings.Status -eq 200) $settings.Status
Check 'settings copy' ($settings.Body -match 'profile, security')
$loginWhileAuth = Get-Path $user '/login'
Check 'auth /login redirects to dashboard' (($loginWhileAuth.Status -eq 302) -or ($loginWhileAuth.Status -eq 307)) $loginWhileAuth.Status
Check 'auth redirect targets /dashboard' ($loginWhileAuth.Location -match '/dashboard') $loginWhileAuth.Location
$logout = Post-Json $user '/api/auth/logout' @{}
Check 'POST /api/auth/logout -> 200' ($logout.Status -eq 200) $logout.Status
$dashAfterLogout = Get-Path $user '/dashboard'
Check 'post-logout /dashboard redirects' (($dashAfterLogout.Status -eq 302) -or ($dashAfterLogout.Status -eq 307)) $dashAfterLogout.Status

Write-Output ''
Write-Output '--- Role-based access ---'
$viewer = New-Client
$viewerLogin = Post-Json $viewer '/api/auth/login' @{ email = 'viewer@acme.dev'; password = 'nexus-demo'; remember = $false }
Check 'viewer can sign in' ($viewerLogin.Status -eq 200) ($viewerLogin.Status.ToString() + ' ' + $viewerLogin.Body)
$viewerSession = Get-Path $viewer '/api/auth/session'
Check 'viewer session is USER' ($viewerSession.Body -match '"role":"USER"') $viewerSession.Body
$viewerSecurity = Get-Path $viewer '/api/security'
Check 'viewer is denied /api/security (403)' ($viewerSecurity.Status -eq 403) $viewerSecurity.Status
$viewerServices = Get-Path $viewer '/api/services'
Check 'viewer can read services' ($viewerServices.Status -eq 200) $viewerServices.Status
$null = Post-Json $viewer '/api/auth/logout' @{}

$root = New-Client
$rootLogin = Post-Json $root '/api/auth/login' @{ email = 'root@acme.dev'; password = 'nexus-demo'; remember = $false }
Check 'super admin can sign in' ($rootLogin.Status -eq 200) ($rootLogin.Status.ToString() + ' ' + $rootLogin.Body)
$rootSecurity = Get-Path $root '/api/security'
Check 'super admin can read /api/security' ($rootSecurity.Status -eq 200) $rootSecurity.Status
$null = Post-Json $root '/api/auth/logout' @{}

Write-Output ''
Write-Output '--- Signup + email verification ---'
$newUser = New-Client
$email = ('qa+' + [DateTimeOffset]::UtcNow.ToUnixTimeMilliseconds() + '@example.com')
$signup = Post-Json $newUser '/api/auth/signup' @{ name = 'QA Bot'; email = $email; password = 'NexusDemo123'; acceptTerms = $true }
Check 'POST /api/auth/signup -> 201' ($signup.Status -eq 201) ($signup.Status.ToString() + ' ' + $signup.Body)
$newDash = Get-Path $newUser '/dashboard'
Check 'signup auto-session /dashboard -> 200' ($newDash.Status -eq 200) $newDash.Status
$verifyUrl = ''
try { $verifyUrl = ($signup.Body | ConvertFrom-Json).verifyUrl } catch {}
Check 'signup returns dev verify link' ([bool]$verifyUrl)
if ($verifyUrl -match 'token=([^&]+)') {
  $token = $matches[1]
  $verify = Post-Json $newUser '/api/auth/verify-email' @{ token = $token }
  Check 'POST /api/auth/verify-email -> 200' ($verify.Status -eq 200) ($verify.Status.ToString() + ' ' + $verify.Body)
}
$newSession = Get-Path $newUser '/api/auth/session'
Check 'new session email verified' (($newSession.Status -eq 200) -and ($newSession.Body -match '"emailVerified":true')) $newSession.Body

Write-Output ''
Write-Output '--- Contact form API ---'
$contactPost = Post-Json $anon '/api/contact' @{ name = 'QA Tester'; email = 'qa@example.com'; company = 'QA'; topic = 'general'; message = 'This is a smoke test of the contact form.'; website = '' }
Check 'POST /api/contact -> 200' ($contactPost.Status -eq 200) ($contactPost.Status.ToString() + ' ' + $contactPost.Body)

Write-Output ''
Write-Output '--- Cleanup test data ---'
npx tsx scripts/cleanup-smoke.ts 2>&1 | ForEach-Object { Write-Output $_ }

Write-Output ''
Write-Output ('Results: ' + $pass + ' passed, ' + $fail + ' failed')
Write-Output ('TEST_SIGNUP_EMAIL=' + $email)
exit $(if ($fail -eq 0) { 0 } else { 1 })
