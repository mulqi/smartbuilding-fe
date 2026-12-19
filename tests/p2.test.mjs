import assert from "node:assert/strict";
import test from "node:test";
import { aggregateCommands, commandResult, mergeSnapshot, reconcileReport } from "../store/building/commands.ts";
import { meterMetrics, powerSeries } from "../lib/utils/telemetry.ts";

const pending = {
  id: "relay", category: "lighting", commandStatus: "pending", correlationId: "new",
  lastCommandAt: "2026-12-20T01:00:00Z", lastReportedAt: "2026-12-20T00:59:00Z",
  reportedState: true, actualState: true, targetState: false,
};

test("polling resolves a matching timeout without replaying the old report", () => {
  const snapshot = { ...pending, commandStatus: "timeout", reportedState: false };
  const [result] = mergeSnapshot([pending], [snapshot]);
  assert.equal(result.commandStatus, "timeout");
  assert.equal(result.actualState, true);
  assert.equal(result.lastReportedAt, pending.lastReportedAt);
  assert.deepEqual(aggregateCommands([commandResult(result)]).failedDeviceIds, ["relay"]);
  const [other] = mergeSnapshot([pending], [{ ...snapshot, correlationId: "old" }]);
  assert.equal(other.commandStatus, "pending");
});

test("an idle physical report clears Retry after a failure", () => {
  const device = reconcileReport({ ...pending, commandStatus: "failed" }, {
    commandStatus: "idle", correlationId: null, reportedState: true,
    lastReportedAt: "2026-12-20T01:01:00Z", reportSource: "mqtt",
  });
  assert.equal(device.targetState, true);
  assert.equal(device.commandStatus, "idle");
  assert.equal(device.correlationId, null);
});

test("zero survives gaps and unavailable power cannot fall back to a meter", () => {
  const { series } = powerSeries([0, null, 10].map((powerW, i) => ({
    timestamp: i * 10000, powerW, currentA: null,
  })), "15m", 20000);
  assert.equal(series[0].path.split("M").length - 1, 2);
  const meter = { watts: 0, powerAvailable: true, alarms: ["OVER_POWER"] };
  assert.equal(meterMetrics([meter], null, 1).measured, 0);
  assert.equal(meterMetrics([meter], { powerAvailable: false }, 1).measured, null);
  assert.equal(meterMetrics([meter], null, 1).overPower, true);
  assert.equal(meterMetrics([{ ...meter, alarms: [] }], null, 1).overPower, false);
});

test("a complete overview retires deleted relays and superseded attempts", () => {
  assert.deepEqual(mergeSnapshot([pending], []), []);
  const newer = { ...pending, lastCommandAt: "2026-12-20T01:02:00Z", correlationId: "replacement" };
  assert.deepEqual(mergeSnapshot([pending], [newer]), [newer]);
  const physical = { ...pending, lastReportedAt: "2026-12-20T01:01:00Z",
    commandStatus: "idle", correlationId: null, targetState: true };
  assert.deepEqual(mergeSnapshot([pending], [physical]), [physical]);
});
