GAMEVAULT — NON-VISUAL DIGITAL DELIVERY
=======================================

Your drop is ready for order {{ $orderNumber }}.

ORDER DETAILS
-------------
Order:       {{ $orderNumber }}
Date:        {{ $orderDate }}
Product:     {{ $productName }}
SKU:         {{ $sku }}
Division:    {{ $division }}
Platform:    {{ $platform }}
Region:      {{ $region }}
@if($denomination)
Denomination: {{ $denomination }}
@endif

YOUR KEY (PREVIEW)
------------------
{{ $maskedKey }}

Your full key is available securely inside My Orders.
Sign in and click "Reveal Key" to see the complete code.

Open My Orders:
{{ $myOrdersUrl }}

REDEMPTION STEPS
----------------
1. Visit the link above and sign in to your GameVault account.
2. Find this order and click "Reveal Key".
3. Copy the key exactly as shown.
4. Redeem it on {{ $platform }} ({{ $region }}).
5. If you need help, contact: {{ $supportEmail }}

ANTI-FRAUD NOTICE
-----------------
GameVault will NEVER ask you to send your key back, share it in a chat,
or provide it to verify your order. Each key is single-use and assigned
exclusively to your account. If you suspect your key has been compromised,
contact support immediately.

---
GameVault Gaming Marketplace
Support: {{ $supportEmail }}
This email was sent because you placed order {{ $orderNumber }}.
Do not forward this email.
