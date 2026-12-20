GAMEVAULT — VISUAL PHYSICAL DISPATCH
=====================================

Your order has been dispatched.

ORDER DETAILS
-------------
Order:          {{ $orderNumber }}
Date:           {{ $orderDate }}
Product:        {{ $productName }}
@if($editionNumber)
Edition:        {{ $editionNumber }}
@endif
Division:       VISUAL
Dispatch Status: {{ ucfirst(str_replace('_', ' ', $dispatchStatus)) }}

@if($hasTracking)
TRACKING INFORMATION
--------------------
Carrier:        {{ $carrier }}
Tracking No.:   {{ $trackingNumber }}
@if($trackingUrl)
Track online:   {{ $trackingUrl }}
@endif
@else
TRACKING INFORMATION
--------------------
Tracking details will be added once your item has been handed to the carrier.
Check My Orders for updates.
@endif

VIEW YOUR ORDER
---------------
{{ $myOrdersUrl }}

ANTI-FRAUD NOTICE
-----------------
GameVault will never ask you to pay additional fees to release your order
or redirect delivery to a different address via email. If you receive such
a request, do not comply and contact us immediately.

---
GameVault Gaming Marketplace
Support: {{ $supportEmail }}
This email was sent because you placed order {{ $orderNumber }}.
