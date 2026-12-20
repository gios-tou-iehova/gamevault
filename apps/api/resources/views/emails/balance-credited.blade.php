<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>GameVault Balance Credited</title>
</head>
<body style="margin:0;padding:0;background-color:#08080a;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;color:#f4f4f5;">
  <table width="100%" cellpadding="0" cellspacing="0" style="padding:36px 16px;background-color:#08080a;">
    <tr>
      <td align="center">
        <table width="600" cellpadding="0" cellspacing="0" style="max-width:600px;background-color:#111114;border:1px solid #27272a;border-radius:20px;overflow:hidden;">
          <tr>
            <td style="padding:28px 32px;background:linear-gradient(135deg,#059669 0%,#065f46 100%);">
              <div style="font-size:11px;letter-spacing:2px;text-transform:uppercase;color:#d1fae5;font-weight:700;">GAMEVAULT WALLET UPDATE</div>
              <h1 style="margin:8px 0 0;font-size:26px;line-height:1.2;color:#ffffff;">+${{ number_format($amountAdded, 2) }} Added to Your Account</h1>
            </td>
          </tr>
          <tr>
            <td style="padding:32px;">
              <p style="margin:0 0 16px;font-size:15px;line-height:1.6;color:#e4e4e7;">
                Hello <strong>{{ $user->name }}</strong>,
              </p>
              <p style="margin:0 0 20px;font-size:15px;line-height:1.6;color:#d4d4d8;">
                Your GameVault member balance has been updated by administration.
              </p>
              <table width="100%" cellpadding="0" cellspacing="0" style="background-color:#09090b;border:1px solid #27272a;border-radius:14px;padding:18px;margin-bottom:24px;">
                <tr>
                  <td style="font-size:12px;color:#a1a1aa;padding-bottom:6px;">AMOUNT CREDITED</td>
                  <td align="right" style="font-size:14px;font-weight:700;color:#4ade80;padding-bottom:6px;">+${{ number_format($amountAdded, 2) }} USD</td>
                </tr>
                <tr>
                  <td style="font-size:12px;color:#a1a1aa;padding-bottom:6px;">NEW WALLET BALANCE</td>
                  <td align="right" style="font-size:16px;font-weight:700;color:#ffffff;padding-bottom:6px;">${{ number_format($newBalance, 2) }} USD</td>
                </tr>
                <tr>
                  <td style="font-size:12px;color:#a1a1aa;">REFERENCE NOTE</td>
                  <td align="right" style="font-size:13px;color:#e4e4e7;">{{ $note }}</td>
                </tr>
              </table>
              <a href="{{ $dashboardUrl }}" style="display:inline-block;padding:14px 26px;background-color:#ea580c;color:#ffffff;text-decoration:none;font-size:13px;font-weight:700;border-radius:12px;">
                View Balance in Dashboard &rarr;
              </a>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>
