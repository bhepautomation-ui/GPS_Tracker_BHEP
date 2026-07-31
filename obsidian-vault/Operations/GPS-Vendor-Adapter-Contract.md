---
title: GPS Vendor Adapter Contract
type: integration-contract
status: PENDING VENDOR INPUT
---

# GPS Vendor Adapter Contract

## Required vendor input

- Transport: TCP/UDP/HTTP/MQTT, host/port/topic, TLS behaviour, reconnect/backoff.
- Frame format: encoding, delimiter/length-prefix, checksum, ACK requirement, max frame size.
- Identity: IMEI/device ID, authentication/token/signature method, rotation process.
- Telemetry: timestamp timezone, latitude/longitude datum, speed unit, heading, accuracy, battery,
  optional source message ID, online/offline behaviour, backfill semantics.
- Error/retry: duplicate/replay guarantee, delivery order, retry timing, rate limits, sample frames.

## Canonical gateway mapping

| Vendor field | Canonical field | Validation |
|---|---|---|
| device identity | `deviceIdentifier` | non-empty; maps to active assignment |
| message ID | `sourceMessageId` | stable per vendor message for idempotency |
| latitude/longitude | `latitude` / `longitude` | WGS84, range checked |
| device timestamp | `recordedAt` | ISO/epoch normalized to UTC |
| speed | `speedKmh` | non-negative; unit conversion explicit |
| battery | `battery` | 0–100 or omitted |
| auth proof | transient credential | never persisted/logged raw |

## Acceptance test

1. Feed vendor valid, fragmented, duplicate, out-of-order, invalid-coordinate, and invalid-credential samples.
2. Prove gateway ACK/reconnect contract where required.
3. Prove unique source message id prevents duplicate location rows.
4. Prove unknown device and invalid credential do not leak secrets or create location rows.
5. Run 30-minute physical route and compare vendor timestamp/position with Race Control freshness.

## Existing boundary

The current `http_json` adapter is a test protocol only. The vendor adapter must implement the
`DeviceMessage` boundary in `apps/ingestion/src/adapters.ts`; it must not bypass validation,
credential verification, idempotency, or rejection logging in the gateway.

## Completion condition

Attach vendor protocol reference, redacted sample frames, adapter tests, and field-test evidence to
the session note before marking `ING-01` vendor compatibility complete.
