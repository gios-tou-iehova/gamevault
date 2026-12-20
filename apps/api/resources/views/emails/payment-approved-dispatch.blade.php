<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>Payment Approved — Driver On The Way</title>
</head>
<body style="margin:0;padding:0;background-color:#08080a;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;color:#f4f4f5;">
  <table width="100%" cellpadding="0" cellspacing="0" style="padding:36px 16px;background-color:#08080a;">
    <tr>
      <td align="center">
        <table width="600" cellpadding="0" cellspacing="0" style="max-width:600px;background-color:#111114;border:1px solid #27272a;border-radius:20px;overflow:hidden;">
          <tr>
            <td style="padding:28px 32px;background:linear-gradient(135deg,#ea580c 0%,#9a3412 100%);">
              <div style="font-size:11px;letter-spacing:2px;text-transform:uppercase;color:#ffedd5;font-weight:700;">GAMEVAULT DISPATCH CONFIRMED</div>
              <h1 style="margin:8px 0 0;font-size:26px;line-height:1.2;color:#ffffff;">Payment Approved — Driver On The Way</h1>
            </td>
          </tr>
          <tr>
            <td style="padding:32px;">
              <p style="margin:0 0 16px;font-size:15px;line-height:1.6;color:#e4e4e7;">
                Hello <strong>{{ $user->name }}</strong>,
              </p>
              <p style="margin:0 0 20px;font-size:15px;line-height:1.6;color:#d4d4d8;">
                Great news! Your payment for order <strong style="color:#fb923c;">{{ $order->order_number }}</strong> has been verified and approved. Your delivery is now cleared and your assigned GameVault courier driver is on the way.
              </p>
              <table width="100%" cellpadding="0" cellspacing="0" style="background-color:#09090b;border:1px solid #27272a;border-radius:14px;padding:18px;margin-bottom:22px;">
                <tr>
                  <td style="font-size:12px;color:#a1a1aa;padding-bottom:6px;">ORDER NUMBER</td>
                  <td align="right" style="font-size:13px;font-weight:700;color:#ffffff;padding-bottom:6px;">{{ $order->order_number }}</td>
                </tr>
                <tr>
                  <td style="font-size:12px;color:#a1a1aa;padding-bottom:6px;">ITEMS</td>
                  <td align="right" style="font-size:13px;font-weight:600;color:#e4e4e7;padding-bottom:6px;">{{ $itemSummary }}</td>
                </tr>
                <tr>
                  <td style="font-size:12px;color:#a1a1aa;">AMOUNT APPROVED</td>
                  <td align="right" style="font-size:14px;font-weight:700;color:#4ade80;">${{ number_format((float) $order->total, 2) }} {{ $order->currency }}</td>
                </tr>
              </table>
              <p style="margin:0 0 24px;font-size:14px;line-height:1.6;color:#d4d4d8;">
                Please open your GameVault Dashboard and <strong>message your driver</strong> with your gate code, landmark, or drop-off instructions so they can reach you smoothly.
              </p>
              <a href="{{ $dashboardUrl }}" style="display:inline-block;padding:14px 26px;background-color:#ea580c;color:#ffffff;text-decoration:none;font-size:13px;font-weight:700;border-radius:12px;">
                Open Dashboard &amp; Message Driver &rarr;
              </a>
            </td>
          </tr>
          <tr>
            <td style="padding:18px 32px;border-top:1px solid #27272a;font-size:11px;color:#71717a;">
              GameVault Member Dispatch · Automated Verification Confirmation
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>
