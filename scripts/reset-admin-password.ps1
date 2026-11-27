$ErrorActionPreference = "Stop"

$projectRoot = Split-Path -Parent $PSScriptRoot
$nodeScriptPath = Join-Path $projectRoot (".tmp-admin-password-reset-" + [guid]::NewGuid().ToString("N") + ".cjs")
$securePassword = $null
$passwordPointer = [IntPtr]::Zero
$password = $null
$scriptExitCode = 1

$nodeScript = @'
const { loadEnvConfig } = require("@next/env");
loadEnvConfig(process.cwd());

const { PrismaClient } = require("@prisma/client");
const bcrypt = require("bcryptjs");
const fs = require("fs");
const ts = require("typescript");

require.extensions[".ts"] = (module, filename) => {
  const source = fs.readFileSync(filename, "utf8");
  const output = ts.transpileModule(source, {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2020,
      esModuleInterop: true,
    },
  }).outputText;
  module._compile(output, filename);
};

const email = "admin@preheritage.com";
const prisma = new PrismaClient();
let password = "";
let passwordUpdated = false;
let authPrisma;

(async () => {
  try {
    password = await new Promise((resolve, reject) => {
      let input = "";
      process.stdin.setEncoding("utf8");
      process.stdin.on("data", (chunk) => { input += chunk; });
      process.stdin.on("end", () => resolve(input.replace(/[\r\n]+$/, "")));
      process.stdin.on("error", reject);
    });

    if (password.length < 12) {
      console.log(JSON.stringify({ updated: false, reason: "minimum_12_characters" }));
      process.exitCode = 2;
      return;
    }

    const existing = await prisma.admin.findUnique({
      where: { email },
      select: { id: true, role: true, isActive: true },
    });

    if (!existing || existing.role !== "SUPER_ADMIN" || !existing.isActive) {
      console.log(JSON.stringify({ updated: false, reason: "active_super_admin_not_found" }));
      process.exitCode = 2;
      return;
    }

    const passwordHash = await bcrypt.hash(password, 12);
    const result = await prisma.admin.updateMany({
      where: {
        id: existing.id,
        email,
        role: "SUPER_ADMIN",
        isActive: true,
      },
      data: { passwordHash },
    });

    if (result.count !== 1) {
      console.log(JSON.stringify({ updated: false, reason: "expected_exactly_one_row" }));
      process.exitCode = 1;
      return;
    }
    passwordUpdated = true;

    const { authOptions } = require("./src/lib/auth.ts");
    authPrisma = require("./src/lib/prisma.ts").default;
    const adminProvider = authOptions.providers
      .map((provider) => provider.options || provider)
      .find((provider) => provider.id === "admin-credentials");
    const authorize = adminProvider && adminProvider.authorize;
    const authenticatedUser = authorize
      ? await authorize(
          { email, password },
          { body: {}, query: {}, headers: {}, method: "POST" },
        )
      : null;

    const token = await authOptions.callbacks.jwt({
      token: {},
      user: authenticatedUser,
      account: { provider: "admin-credentials" },
    });
    const session = await authOptions.callbacks.session({ session: { user: {} }, token });
    const { adminSessionStatus } = require("./src/lib/admin-session-access.ts");
    const authorizationStatus = adminSessionStatus(session.user);
    const activeAdmin = authenticatedUser
      ? await prisma.admin.findFirst({
          where: {
            isActive: true,
            OR: [
              { id: authenticatedUser.id },
              { email: { equals: email, mode: "insensitive" } },
            ],
          },
          select: { id: true, role: true },
        })
      : null;

    const verified = Boolean(
      authenticatedUser &&
      activeAdmin &&
      activeAdmin.id === existing.id &&
      activeAdmin.role === "SUPER_ADMIN" &&
      session.user.role === "ADMIN" &&
      session.user.adminRole === "SUPER_ADMIN" &&
      authorizationStatus === 200,
    );

    console.log(JSON.stringify({
      updated: true,
      credentialProviderAccepted: Boolean(authenticatedUser),
      activeSuperAdminVerified: Boolean(activeAdmin && activeAdmin.role === "SUPER_ADMIN"),
      sessionRole: session.user.role || null,
      sessionAdminRole: session.user.adminRole || null,
      authorizationStatus,
      verificationSucceeded: verified,
    }));

    if (!verified) process.exitCode = 1;
  } catch (error) {
    console.log(JSON.stringify({
      updated: passwordUpdated,
      verificationComplete: false,
      errorCode: error && error.code ? String(error.code) : "password_reset_error",
    }));
    process.exitCode = 1;
  } finally {
    password = "";
    await prisma.$disconnect();
    if (authPrisma) await authPrisma.$disconnect();
  }
})();
'@

try {
  [System.IO.File]::WriteAllText(
    $nodeScriptPath,
    $nodeScript,
    [System.Text.UTF8Encoding]::new($false)
  )

  Set-Location $projectRoot
  $securePassword = Read-Host "New admin password (hidden; minimum 12 characters)" -AsSecureString
  $passwordPointer = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($securePassword)
  $password = [Runtime.InteropServices.Marshal]::PtrToStringBSTR($passwordPointer)
  $password | & node $nodeScriptPath
  $scriptExitCode = $LASTEXITCODE
} catch {
  Write-Output '{"updated":false,"verificationComplete":false,"error":"local_reset_failed"}'
  $scriptExitCode = 1
} finally {
  if ($passwordPointer -ne [IntPtr]::Zero) {
    [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($passwordPointer)
  }
  if ($securePassword) { $securePassword.Dispose() }
  $password = $null
  Remove-Item -LiteralPath $nodeScriptPath -Force -ErrorAction SilentlyContinue
}

if ($scriptExitCode -ne 0) { exit $scriptExitCode }
