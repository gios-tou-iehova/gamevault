<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<title>Your GameVault Order Has Been Dispatched</title>
<style>
  body { margin: 0; padding: 0; background: #0d0f1a; font-family: Arial, Helvetica, sans-serif; color: #e2e8f0; }
  .wrapper { max-width: 600px; margin: 0 auto; padding: 32px 16px; }
  .header { text-align: center; padding-bottom: 24px; border-bottom: 1px solid #1e2130; }
  .logo { font-size: 22px; font-weight: 900; color: #ffffff; letter-spacing: -0.5px; }
  .logo span { color: #7c3aed; }
  .badge { display: inline-block; margin-top: 8px; background: #0f766e; color: #fff; font-size: 11px; font-weight: 700; letter-spacing: 1px; text-transform: uppercase; padding: 4px 10px; border-radius: 999px; }
  .section { background: #12141f; border: 1px solid #1e2130; border-radius: 12px; padding: 24px; margin-top: 20px; }
  .section-title { font-size: 13px; font-weight: 700; text-transform: uppercase; letter-spacing: 1px; color: #0d9488; margin: 0 0 14px; }
  .row { display: flex; justify-content: space-between; padding: 8px 0; border-bottom: 1px solid #1e2130; font-size: 14px; }
  .row:last-child { border-bottom: none; }
  .row .label { color: #94a3b8; }
  .row .value { font-weight: 600; color: #f1f5f9; text-align: right; }
  .tracking-box { background: #0d0f1a; border: 1px dashed #0d9488; border-radius: 10px; padding: 18px; text-align: center; margin-top: 16px; }
  .tracking-box .t-label { font-size: 11px; text-transform: uppercase; letter-spacing: 1px; color: #0d9488; margin-bottom: 8px; }
  .tracking-number { font-family: 'Courier New', monospace; font-size: 18px; font-weight: 700; color: #5eead4; letter-spacing: 2px; }
  .cta { text-align: center; margin-top: 20px; }
  .cta a { display: inline-block; background: #0f766e; color: #ffffff; font-size: 15px; font-weight: 700; text-decoration: none; padding: 14px 32px; border-radius: 10px; }
  .cta a.secondary { background: transparent; border: 1px solid #0f766e; color: #0d9488; margin-top: 10px; }
  .fraud { background: #1a1200; border: 1px solid #3d2c00; border-radius: 10px; padding: 16px; margin-top: 20px; font-size: 12px; color: #fbbf24; line-height: 1.6; }
  .fraud strong { display: block; margin-bottom: 4px; }
  .footer { text-align: center; margin-top: 32px; font-size: 12px; color: #475569; padding-top: 20px; border-top: 1px solid #1e2130; }
  .footer a { color: #0d9488; text-decoration: none; }
</style>
</head>
<body>
<div class="wrapper">

  <div class="header">
    <div class="logo">GAME<span>VAULT</span></div>
    <div class="badge">VISUAL · PHYSICAL DISPATCH</div>
  </div>

  <div class="section">
    <div class="section-title">Order Summary</div>
    <div class="row"><span class="label">Order</span><span class="value">{{ $orderNumber }}</span></div>
    <div class="row"><span class="label">Date</span><span class="value">{{ $orderDate }}</span></div>
    <div class="row"><span class="label">Product</span><span class="value">{{ $productName }}</span></div>
    @if($editionNumber)
    <div class="row"><span class="label">Edition</span><span class="value">{{ $editionNumber }}</span></div>
    @endif
    <div class="row"><span class="label">Division</span><span class="value">VISUAL</span></div>
    <div class="row"><span class="label">Dispatch Status</span><span class="value">{{ ucfirst(str_replace('_', ' ', $dispatchStatus)) }}</span></div>
  </div>

  @if($hasTracking)
  <div class="section">
    <div class="section-title">Tracking Information</div>
    <div class="tracking-box">
      <div class="t-label">{{ $carrier }}</div>
      <div class="tracking-number">{{ $trackingNumber }}</div>
    </div>
    @if($trackingUrl)
    <div class="cta">
      <a href="{{ $trackingUrl }}">Track My Order →</a>
    </div>
    @endif
  </div>
  @else
  <div class="section">
    <div class="section-title">Tracking Information</div>
    <p style="font-size:14px; color:#94a3b8; margin:0;">
      Tracking details will be added to your order once your item has been
      handed to the carrier. Check My Orders for updates.
    </p>
  </div>
  @endif

  <div class="cta" style="margin-top:20px;">
    <a href="{{ $myOrdersUrl }}" class="secondary" style="display:inline-block; border:1px solid #0f766e; color:#0d9488; font-size:14px; font-weight:700; text-decoration:none; padding:12px 28px; border-radius:10px;">
      View Order in My Orders →
    </a>
  </div>

  <div class="fraud">
    <strong>⚠ Anti-Fraud Notice</strong>
    GameVault will never ask you to pay additional fees to release your order
    or redirect delivery to a different address via email. If you receive such
    a request, do not comply — contact us immediately at
    <a href="mailto:{{ $supportEmail }}" style="color:#fbbf24;">{{ $supportEmail }}</a>.
  </div>

  <div class="footer">
    <p>GameVault — Gaming Marketplace</p>
    <p>Need help? <a href="mailto:{{ $supportEmail }}">{{ $supportEmail }}</a></p>
    <p style="margin-top:12px; color:#334155;">This email was sent because you placed order {{ $orderNumber }}.</p>
  </div>

</div>
</body>
</html>
