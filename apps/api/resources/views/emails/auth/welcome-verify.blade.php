<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<title>Welcome to GameVault — Verify Your Membership</title>
</head>
<body style="margin:0;padding:0;background-color:#060608;font-family:Arial,Helvetica,sans-serif;color:#f8fafc;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:#060608;padding:32px 12px;">
    <tr>
      <td align="center">
        <table role="presentation" width="640" cellspacing="0" cellpadding="0" style="max-width:640px;width:100%;background-color:#0B0B0D;border:1px solid #27272a;">
          <!-- TOP BRAND BAR -->
          <tr>
            <td style="padding:20px 28px;border-bottom:1px solid #27272a;background-color:#0B0B0D;">
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0">
                <tr>
                  <td style="font-size:22px;font-weight:900;letter-spacing:1px;color:#ffffff;">
                    GAME<span style="color:#ea580c;">VAULT</span><sup style="font-size:10px;color:#a1a1aa;">TM</sup>
                  </td>
                  <td align="right" style="font-family:'Courier New',monospace;font-size:11px;letter-spacing:2px;color:#ea580c;text-transform:uppercase;">
                    MEMBER CLEARANCE // {{ $memberCode }}
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- HERO 4K BANNER -->
          <tr>
            <td style="position:relative;background-color:#111115;border-bottom:2px solid #ea580c;">
              <img src="{{ $heroBannerUrl }}" alt="GameVault 4K Welcome Banner" width="640" style="display:block;width:100%;max-height:240px;object-fit:cover;border:0;" />
              <div style="padding:24px 28px;background:linear-gradient(135deg,#0B0B0D 0%,#18181b 100%);">
                <div style="font-family:'Courier New',monospace;font-size:11px;letter-spacing:3px;color:#06B6D4;text-transform:uppercase;margin-bottom:8px;">
                  MEMBERSHIP VERIFICATION REQUIRED
                </div>
                <h1 style="margin:0;font-size:30px;line-height:1.1;font-weight:900;color:#ffffff;text-transform:uppercase;">
                  WELCOME TO GAMEVAULT, {{ strtoupper($memberName) }}
                </h1>
                <p style="margin:12px 0 0;font-size:15px;line-height:1.6;color:#d4d4d8;">
                  Your registration details from <strong style="color:#ffffff;">{{ $memberLocation }}</strong> have been checked and your GameVault Member Pass is reserved. Click below to verify your email address and activate full member access.
                </p>
              </div>
            </td>
          </tr>

          <!-- PRIMARY VERIFICATION CTA -->
          <tr>
            <td style="padding:28px;text-align:center;background-color:#0B0B0D;border-bottom:1px solid #27272a;">
              <a href="{{ $verifyUrl }}" style="display:inline-block;background-color:#ea580c;color:#ffffff;font-family:'Courier New',monospace;font-size:13px;font-weight:700;letter-spacing:2px;text-transform:uppercase;text-decoration:none;padding:16px 34px;border:1px solid #fb923c;">
                VERIFY EMAIL &amp; ACTIVATE MEMBERSHIP &rarr;
              </a>
              <p style="margin:14px 0 0;font-size:12px;color:#71717a;">
                Registered Email: <span style="color:#e4e4e7;">{{ $memberEmail }}</span> &bull; Origin: <span style="color:#e4e4e7;">{{ $memberLocation }}</span>
              </p>
            </td>
          </tr>

          <!-- DUAL DIVISION BANNERS (DIGITAL & PHYSICAL) -->
          <tr>
            <td style="padding:24px 28px;background-color:#09090b;">
              <div style="font-family:'Courier New',monospace;font-size:11px;letter-spacing:2px;color:#a1a1aa;text-transform:uppercase;margin-bottom:14px;">
                WHAT UNLOCKS ONCE VERIFIED
              </div>
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0">
                <tr>
                  <td width="48%" valign="top" style="background-color:#111115;border:1px solid #06B6D4;">
                    <img src="{{ $digitalBannerUrl }}" alt="Digital Vault Banner" width="280" style="display:block;width:100%;height:120px;object-fit:cover;border:0;" />
                    <div style="padding:14px;">
                      <div style="font-family:'Courier New',monospace;font-size:10px;letter-spacing:2px;color:#06B6D4;text-transform:uppercase;">DIVISION 01</div>
                      <div style="margin-top:4px;font-size:16px;font-weight:800;color:#ffffff;">DIGITAL REALM</div>
                      <div style="margin-top:6px;font-size:12px;line-height:1.5;color:#a1a1aa;">$100+ AAA editions, DLC bundles, studio assets &amp; instant vault keys.</div>
                    </div>
                  </td>
                  <td width="4%"></td>
                  <td width="48%" valign="top" style="background-color:#111115;border:1px solid #ea580c;">
                    <img src="{{ $physicalBannerUrl }}" alt="Physical Hardware Banner" width="280" style="display:block;width:100%;height:120px;object-fit:cover;border:0;" />
                    <div style="padding:14px;">
                      <div style="font-family:'Courier New',monospace;font-size:10px;letter-spacing:2px;color:#ea580c;text-transform:uppercase;">DIVISION 02</div>
                      <div style="margin-top:4px;font-size:16px;font-weight:800;color:#ffffff;">PHYSICAL VAULT</div>
                      <div style="margin-top:6px;font-size:12px;line-height:1.5;color:#a1a1aa;">RTX 5090 GPUs, PS5 Pro, 4K OLED displays &amp; custom gaming PCs.</div>
                    </div>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- FOOTER -->
          <tr>
            <td style="padding:20px 28px;background-color:#060608;border-top:1px solid #27272a;font-size:11px;line-height:1.6;color:#71717a;text-align:center;">
              If the button does not work, copy and paste this link into your browser:<br />
              <a href="{{ $verifyUrl }}" style="color:#ea580c;word-break:break-all;">{{ $verifyUrl }}</a><br /><br />
              &copy; {{ date('Y') }} GameVault. Verified Member Network.
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>
