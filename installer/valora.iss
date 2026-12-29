; VALORA per-user Windows installer (CP109, Inno Setup 6).
; Evaluation / single-machine tier per docs/CP100E_WINDOWS_DISTRIBUTION_AUDIT.md.
; NOT the multi-user production shape (that needs a service host + PostgreSQL).
;
; Build inputs (supplied by CI, see .github/workflows/valora-windows-installer.yml):
;   ISCC /DStageDir=<stage> /DAppVersion=<x.y.z> installer\valora.iss
;   <stage>\app\...            Next.js standalone tree (scripts/stage-standalone-cp100f.mjs)
;   <stage>\runtime\node.exe   pinned Node.js LTS x64 binary
;
; Layout:
;   App  : %LOCALAPPDATA%\VALORA          (replaced on upgrade, removed on uninstall)
;   Data : %LOCALAPPDATA%\VALORA-data     (NEVER touched by upgrade or uninstall;
;                                          prompt-free preserve, by design)
; No administrator rights required. Server binds 127.0.0.1 only.

#ifndef StageDir
  #define StageDir "..\build\stage"
#endif
#ifndef AppVersion
  #define AppVersion "0.0.0"
#endif

#define AppName "VALORA"
#define AppPublisher "VALORA"

[Setup]
; Fixed AppId: upgrades must reuse it so Inno replaces in place.
AppId={{7E4B1C2A-9D3F-4A6E-B5C1-2F8A0D6E4B91}
AppName={#AppName}
AppVersion={#AppVersion}
AppPublisher={#AppPublisher}
VersionInfoVersion={#AppVersion}
DefaultDirName={localappdata}\VALORA
DefaultGroupName=VALORA
DisableProgramGroupPage=yes
PrivilegesRequired=lowest
ArchitecturesAllowed=x64compatible
ArchitecturesInstallIn64BitMode=x64compatible
OutputDir=output
OutputBaseFilename=VALORA-Setup-{#AppVersion}
Compression=lzma2/ultra64
SolidCompression=yes
WizardStyle=modern
; Close a running VALORA server ourselves (see [Code]); never prompt to
; close unrelated applications, never force-restart.
CloseApplications=no
RestartApplications=no
UninstallDisplayName={#AppName} {#AppVersion}
; Data directory is intentionally absent from every delete directive.

[Files]
Source: "{#StageDir}\app\*"; DestDir: "{app}\app"; Flags: recursesubdirs createallsubdirs ignoreversion
Source: "{#StageDir}\runtime\node.exe"; DestDir: "{app}\runtime"; Flags: ignoreversion

[Dirs]
; Created if absent, left alone if present. Uninstall does not remove these
; (no uninsneveruninstall flag needed: dirs outside {app} are not removed).
Name: "{localappdata}\VALORA-data"
Name: "{localappdata}\VALORA-data\secrets"

[Icons]
Name: "{group}\VALORA"; Filename: "{app}\launch-valora.cmd"; WorkingDir: "{app}"; Comment: "Start VALORA (loopback only) and open it in your browser"
Name: "{group}\Stop VALORA"; Filename: "{app}\stop-valora.cmd"; WorkingDir: "{app}"; Comment: "Stop the local VALORA server"
Name: "{group}\VALORA data folder"; Filename: "{localappdata}\VALORA-data"; Comment: "Preserved across upgrade and uninstall"
Name: "{group}\Uninstall VALORA"; Filename: "{uninstallexe}"

[UninstallDelete]
; Generated launchers + disposable Next route cache only. Never VALORA-data.
Type: files; Name: "{app}\launch-valora.cmd"
Type: files; Name: "{app}\stop-valora.cmd"
Type: filesandordirs; Name: "{app}\app\.next\server\route-cache"
Type: dirifempty; Name: "{app}"

[Run]
Filename: "{app}\launch-valora.cmd"; Description: "Start VALORA now"; Flags: postinstall nowait skipifsilent shellexec

[Code]
const
  DataDirName = 'VALORA-data';

function DataDir: String;
begin
  Result := ExpandConstant('{localappdata}\') + DataDirName;
end;

{ Stop only node.exe processes running from this install dir, so upgrade /
  uninstall never fight locked files and never kill unrelated Node apps. }
procedure StopValoraServer;
var
  ResultCode: Integer;
  Cmd, AppPath: String;
begin
  AppPath := ExpandConstant('{app}');
  StringChangeEx(AppPath, '''', '''''', True);
  Cmd := '-NoProfile -ExecutionPolicy Bypass -Command "' +
    'Get-CimInstance Win32_Process -Filter \"Name=''node.exe''\" | ' +
    'Where-Object { $_.ExecutablePath -like ''' +
    AppPath + '\*'' } | ' +
    'ForEach-Object { Stop-Process -Id $_.ProcessId -Force -ErrorAction SilentlyContinue }"';
  Exec('powershell.exe', Cmd, '', SW_HIDE, ewWaitUntilTerminated, ResultCode);
end;

function PrepareToInstall(var NeedsRestart: Boolean): String;
begin
  StopValoraServer;
  Result := '';
end;

function InitializeUninstall: Boolean;
begin
  StopValoraServer;
  Result := True;
end;

{ Launcher + stopper are generated here so the .iss is the single source.
  Loopback-only: HOSTNAME is hard-set to 127.0.0.1, not inherited.
  VALORA_PORT / VALORA_NO_BROWSER exist for CI lifecycle QA. }
procedure WriteLaunchers;
var
  Launch, Stop: String;
begin
  Launch :=
    '@echo off' + #13#10 +
    'setlocal' + #13#10 +
    'if not defined VALORA_PORT set VALORA_PORT=3210' + #13#10 +
    'set HOSTNAME=127.0.0.1' + #13#10 +
    'set PORT=%VALORA_PORT%' + #13#10 +
    'set NODE_ENV=production' + #13#10 +
    'set VALORA_STORAGE=json' + #13#10 +
    'set VALORA_DATA_DIR=%LOCALAPPDATA%\VALORA-data' + #13#10 +
    'if not exist "%VALORA_DATA_DIR%\secrets" mkdir "%VALORA_DATA_DIR%\secrets"' + #13#10 +
    'start "VALORA server" /min "%~dp0runtime\node.exe" "%~dp0app\server.js"' + #13#10 +
    'powershell -NoProfile -ExecutionPolicy Bypass -Command "' +
      '$u=''http://127.0.0.1:''+$env:VALORA_PORT+''/api/v1/health'';' +
      'for($i=0;$i -lt 60;$i++){try{$r=Invoke-WebRequest -UseBasicParsing -TimeoutSec 2 $u;' +
      'if($r.StatusCode -eq 200){exit 0}}catch{};Start-Sleep -Milliseconds 500};exit 1"' + #13#10 +
    'if errorlevel 1 (echo VALORA failed to start. & exit /b 1)' + #13#10 +
    'if not defined VALORA_NO_BROWSER start "" "http://127.0.0.1:%VALORA_PORT%/"' + #13#10 +
    'echo VALORA running at http://127.0.0.1:%VALORA_PORT%/  (Stop VALORA shortcut stops it)' + #13#10 +
    'exit /b 0' + #13#10;
  SaveStringToFile(ExpandConstant('{app}\launch-valora.cmd'), Launch, False);

  Stop :=
    '@echo off' + #13#10 +
    'powershell -NoProfile -ExecutionPolicy Bypass -Command "' +
      'Get-CimInstance Win32_Process -Filter \"Name=''node.exe''\" | ' +
      'Where-Object { $_.ExecutablePath -like ''%~dp0*'' } | ' +
      'ForEach-Object { Stop-Process -Id $_.ProcessId -Force -ErrorAction SilentlyContinue }"' + #13#10 +
    'echo VALORA stopped.' + #13#10;
  SaveStringToFile(ExpandConstant('{app}\stop-valora.cmd'), Stop, False);
end;

{ POSIX mode 0o600 is ignored on NTFS, so restrict the secrets dir with an
  explicit ACL: current user + SYSTEM only, inheritance removed. }
procedure HardenSecretsAcl;
var
  ResultCode: Integer;
  Secrets, User: String;
begin
  Secrets := DataDir + '\secrets';
  User := GetEnv('USERDOMAIN') + '\' + GetEnv('USERNAME');
  Exec('icacls.exe',
    '"' + Secrets + '" /inheritance:r /grant:r "' + User + ':(OI)(CI)F" "SYSTEM:(OI)(CI)F"',
    '', SW_HIDE, ewWaitUntilTerminated, ResultCode);
  if ResultCode <> 0 then
    Log('WARNING: icacls hardening failed for ' + Secrets);
end;

procedure CurStepChanged(CurStep: TSetupStep);
begin
  if CurStep = ssPostInstall then
  begin
    ForceDirectories(DataDir + '\secrets');
    WriteLaunchers;
    HardenSecretsAcl;
  end;
end;

{ Uninstall removes the app directory only. %LOCALAPPDATA%\VALORA-data (state, secrets,
  backups) is preserved prompt-free; delete it manually to erase data.
  This is deliberate: an uninstaller must never destroy financial records. }
