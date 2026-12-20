<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<title>Your GameVault Drop is Ready</title>
<style>
  body { margin: 0; padding: 0; background: #0d0f1a; font-family: Arial, Helvetica, sans-serif; color: #e2e8f0; }
  .wrapper { max-width: 600px; margin: 0 auto; padding: 32px 16px; }
  .header { text-align: center; padding-bottom: 24px; border-bottom: 1px solid #1e2130; }
  .logo { font-size: 22px; font-weight: 900; color: #ffffff; letter-spacing: -0.5px; }
  .logo span { color: #7c3aed; }
  .badge { display: inline-block; margin-top: 8px; background: #7c3aed; color: #fff; font-size: 11px; font-weight: 700; letter-spacing: 1px; text-transform: uppercase; padding: 4px 10px; border-radius: 999px; }
  .section { background: #12141f; border: 1px solid #1e2130; border-radius: 12px; padding: 24px; margin-top: 20px; }
  .section-title { font-size: 13px; font-weight: 700; text-transform: uppercase; letter-spacing: 1px; color: #7c3aed; margin: 0 0 14px; }
  .row { display: flex; justify-content: space-between; padding: 8px 0; border-bottom: 1px solid #1e2130; font-size: 14px; }
  .row:last-child { border-bottom: none; }
  .row .label { color: #94a3b8; }
  .row .value { font-weight: 600; color: #f1f5f9; text-align: right; }
  .key-box { background: #0d0f1a; border: 1px dashed #7c3aed; border-radius: 10px; padding: 18px; text-align: center; margin-top: 16px; }
  .key-box .key-label { font-size: 11px; text-transform: uppercase; letter-spacing: 1px; color: #7c3aed; margin-bottom: 8px; }
  .key-masked { font-family: 'Courier New', monospace; font-size: 20px; font-weight: 700; color: #c4b5fd; letter-spacing: 3px; }
  .key-note { font-size: 12px; color: #64748b; margin-top: 8px; }
  .cta { text-align: center; margin-top: 24px; }
  .cta a { display: inline-block; background: #7c3aed; color: #ffffff; font-size: 15px; font-weight: 700; text-decoration: none; padding: 14px 32px; border-radius: 10px; }
  .steps { margin-top: 6px; }
  .steps ol { padding-left: 18px; margin: 0; }
  .steps li { font-size: 14px; color: #cbd5e1; padding: 4px 0; }
  .fraud { background: #1a1200; border: 1px solid #3d2c00; border-radius: 10px; padding: 16px; margin-top: 20px; font-size: 12px; color: #fbbf24; line-height: 1.6; }
  .fraud strong { display: block; margin-bottom: 4px; }
  .footer { text-align: center; margin-top: 32px; font-size: 12px; color: #475569; padding-top: 20px; border-top: 1px solid #1e2130; }
  .footer a { color: #7c3aed; text-decoration: none; }
</style>
</head>
<body>
<div class="wrapper">

  <div class="header">
    <div class="logo">GAME<span>VAULT</span></div>
    <div class="badge">NON-VISUAL · DIGITAL DELIVERY</div>
  </div>

  <div class="section">
    <div class="section-title">Order Summary</div>
    <div class="row"><span class="label">Order</span><span class="value">{{ $orderNumber }}</span></div>
    <div class="row"><span class="label">Date</span><span class="value">{{ $orderDate }}</span></div>
    <div class="row"><span class="label">Product</span><span class="value">{{ $productName }}</span></div>
    <div class="row"><span class="label">SKU</span><span class="value">{{ $sku }}</span></div>
    <div class="row"><span class="label">Division</span><span class="value">{{ $division }}</span></div>
    <div class="row"><span class="label">Platform</span><span class="value">{{ $platform }}</span></div>
    <div class="row"><span class="label">Region</span><span class="value">{{ $region }}</span></div>
    @if($denomination)
    <div class="row"><span class="label">Denomination</span><span class="value">{{ $denomination }}</span></div>
    @endif
  </div>

  <div class="section">
    <div class="section-title">Your Drop</div>
    <div class="key-box">
      <div class="key-label">Key Preview</div>
      <div class="key-masked">{{ $maskedKey }}</div>
      <div class="key-note">Sign in to My Orders to reveal your full key.</div>
    </div>

    <div class="cta">
      <a href="{{ $myOrdersUrl }}">Open in My Orders →</a>
    </div>
  </div>

  <div class="section steps">
    <div class="section-title">Redemption Steps</div>
    <ol>
      <li>Click <strong>Open in My Orders</strong> above and sign in.</li>
      <li>Locate this order and click <strong>Reveal Key</strong>.</li>
      <li>Copy the key exactly as shown — do not share it.</li>
      <li>Redeem the key on the platform indicated ({{ $platform }}, {{ $region }}).</li>
      <li>If you encounter any issues, contact us at <a href="mailto:{{ $supportEmail }}" style="color:#7c3aed;">{{ $supportEmail }}</a>.</li>
    </ol>
  </div>

  <div class="fraud">
    <strong>⚠ Anti-Fraud Notice</strong>
    GameVault will never ask you to send your key back, share it in a chat, or provide it
    to verify your order. Keep your key private. Each key is single-use and assigned
    exclusively to your account. Sharing or reselling keys violates our terms of service.
    If you suspect your key has been compromised, contact support immediately.
  </div>

  <div class="footer">
    <p>GameVault — Gaming Marketplace</p>
    <p>Need help? <a href="mailto:{{ $supportEmail }}">{{ $supportEmail }}</a></p>
    <p style="margin-top:12px; color:#334155;">This email was sent to you because you placed order {{ $orderNumber }}.
    Do not forward this email.</p>
  </div>

</div>
</body>
</html>
