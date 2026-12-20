<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<title>Receipt Verified — Waiting for Approval</title>
</head>
<body style="margin:0;padding:0;background:#fff7ed;font-family:Arial,Helvetica,sans-serif;color:#1a0a00;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="padding:32px 12px;">
    <tr>
      <td align="center">
        <table role="presentation" width="600" cellspacing="0" cellpadding="0" style="max-width:600px;width:100%;background:#ffffff;border:2px solid #1a0a00;">
          <tr>
            <td style="padding:20px 28px;border-bottom:2px solid #1a0a00;background:#1a0a00;color:#ffffff;">
              <strong style="font-size:20px;letter-spacing:1px;">GAME<span style="color:#ea580c;">VAULT</span></strong>
              <span style="float:right;font-family:'Courier New',monospace;font-size:11px;color:#ea580c;">WAITING FOR APPROVAL</span>
            </td>
          </tr>
          <tr>
            <td style="padding:28px;">
              <h1 style="margin:0;font-size:24px;color:#1a0a00;">RECEIPT CHECKED &amp; VERIFIED</h1>
              <p style="margin:12px 0 0;font-size:15px;line-height:1.6;color:#1a0a00;">
                Hi <strong>{{ $memberName }}</strong>, your uploaded receipt for order <strong>{{ $orderNumber }}</strong> passed our automated strict OCR, date, and amount verification checks.
              </p>
              <table role="presentation" width="100%" cellspacing="0" cellpadding="8" style="margin-top:18px;border:1px solid #e5e7eb;background:#fff7ed;font-size:13px;">
                <tr><td><strong>Order:</strong></td><td>{{ $orderNumber }}</td></tr>
                <tr><td><strong>Method:</strong></td><td>{{ $paymentMethodLabel }}</td></tr>
                <tr><td><strong>Amount:</strong></td><td>{{ $amountFormatted }}</td></tr>
                <tr><td><strong>Verified Receipt Date:</strong></td><td>{{ $detectedDates }}</td></tr>
                <tr><td><strong>Current Status:</strong></td><td style="color:#ea580c;font-weight:bold;">WAITING FOR APPROVAL</td></tr>
              </table>
              <p style="margin:18px 0 0;font-size:14px;color:#1a0a00;">
                Your order is now queued for final administrator approval and instant fulfillment.
              </p>
              <div style="margin-top:24px;">
                <a href="{{ $orderUrl }}" style="display:inline-block;background:#ea580c;color:#ffffff;font-family:'Courier New',monospace;font-size:12px;font-weight:bold;text-decoration:none;padding:14px 26px;text-transform:uppercase;">VIEW ORDER STATUS &rarr;</a>
              </div>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>
