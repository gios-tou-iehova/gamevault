<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<title>Your Investment Balance Increased</title>
<style>
  * { margin: 0; padding: 0; box-sizing: border-box; }
  body { background: #0f0f0f; font-family: 'Segoe UI', Arial, sans-serif; color: #f5f5f5; }
  .wrapper { max-width: 600px; margin: 0 auto; padding: 32px 16px; }
  .card { background: #1a1a1a; border-radius: 16px; overflow: hidden; border: 1px solid #2a2a2a; }
  .header { background: linear-gradient(135deg, #ea580c, #c2410c); padding: 36px 32px; text-align: center; }
  .header h1 { font-size: 26px; font-weight: 800; color: #fff; letter-spacing: -0.5px; }
  .header p { font-size: 14px; color: rgba(255,255,255,0.8); margin-top: 6px; }
  .body { padding: 32px; }
  .greeting { font-size: 16px; color: #ccc; margin-bottom: 24px; }
  .amount-box { background: #0f0f0f; border: 2px solid #ea580c; border-radius: 12px; padding: 24px; text-align: center; margin-bottom: 24px; }
  .amount-label { font-size: 11px; text-transform: uppercase; letter-spacing: 2px; color: #888; margin-bottom: 8px; }
  .amount-value { font-size: 42px; font-weight: 900; color: #ea580c; }
  .stats-row { display: flex; gap: 12px; margin-bottom: 24px; }
  .stat-box { flex: 1; background: #111; border-radius: 10px; padding: 16px; text-align: center; border: 1px solid #2a2a2a; }
  .stat-label { font-size: 10px; text-transform: uppercase; letter-spacing: 1.5px; color: #666; margin-bottom: 6px; }
  .stat-value { font-size: 20px; font-weight: 700; color: #fff; }
  .progress-wrap { margin-bottom: 24px; }
  .progress-label { display: flex; justify-content: space-between; font-size: 12px; color: #888; margin-bottom: 8px; }
  .progress-bar { height: 10px; background: #2a2a2a; border-radius: 99px; overflow: hidden; }
  .progress-fill { height: 100%; background: linear-gradient(90deg, #ea580c, #f97316); border-radius: 99px; transition: width 0.4s; }
  .message-box { background: #111; border-left: 3px solid #ea580c; border-radius: 0 8px 8px 0; padding: 14px 16px; margin-bottom: 28px; font-size: 14px; color: #ccc; line-height: 1.6; }
  .cta { text-align: center; margin-bottom: 28px; }
  .btn { display: inline-block; background: #ea580c; color: #fff; text-decoration: none; font-weight: 700; font-size: 15px; padding: 14px 36px; border-radius: 10px; letter-spacing: 0.5px; }
  .footer { padding: 20px 32px; border-top: 1px solid #2a2a2a; text-align: center; font-size: 12px; color: #555; }
  .footer a { color: #ea580c; text-decoration: none; }
</style>
</head>
<body>
<div class="wrapper">
  <div class="card">

    <div class="header">
      <h1>💰 Balance Increased!</h1>
      <p>Your GameVault investment just grew</p>
    </div>

    <div class="body">
      <p class="greeting">Hey {{ $member->name }},</p>

      <div class="amount-box">
        <div class="amount-label">Amount Added</div>
        <div class="amount-value">+${{ number_format($amountAdded, 2) }}</div>
      </div>

      <div class="stats-row">
        <div class="stat-box">
          <div class="stat-label">New Balance</div>
          <div class="stat-value">${{ number_format($newBalance, 2) }}</div>
        </div>
        <div class="stat-box">
          <div class="stat-label">Target</div>
          <div class="stat-value">${{ number_format($investment->target_amount, 2) }}</div>
        </div>
        <div class="stat-box">
          <div class="stat-label">Progress</div>
          <div class="stat-value">{{ $progress }}%</div>
        </div>
      </div>

      <div class="progress-wrap">
        <div class="progress-label">
          <span>Growth Progress</span>
          <span>{{ $progress }}% toward target</span>
        </div>
        <div class="progress-bar">
          <div class="progress-fill" style="width: {{ $progress }}%"></div>
        </div>
      </div>

      @if($adminMessage)
      <div class="message-box">
        <strong>Message from GameVault:</strong><br />{{ $adminMessage }}
      </div>
      @endif

      @if($newBalance >= $investment->target_amount)
      <div class="message-box" style="border-color:#22c55e; background:#0a1f0a; color:#86efac;">
        🏆 <strong>Congratulations!</strong> Your investment has reached your target amount of ${{ number_format($investment->target_amount, 2) }}. Log in to your dashboard to request your withdrawal.
      </div>
      @endif

      <div class="cta">
        <a href="{{ $dashboardUrl }}" class="btn">View My Dashboard →</a>
      </div>
    </div>

    <div class="footer">
      You are receiving this because you have an active investment on GameVault.<br />
      <a href="{{ $dashboardUrl }}">GameVault Dashboard</a> &nbsp;·&nbsp; © {{ date('Y') }} GameVault
    </div>

  </div>
</div>
</body>
</html>
