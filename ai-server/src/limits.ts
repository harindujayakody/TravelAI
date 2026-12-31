import { DurableObject } from "cloudflare:workers";

export type Limit = { key: string; most: number };

/** The date in Sri Lanka, where a new day of plans starts at midnight. */
export const dayNow = (now = Date.now()) =>
	new Date(now + 5.5 * 3_600_000).toISOString().slice(0, 10);

/**
 * Counts plans per day and keeps reports.
 * shortcut: one object does this for the whole app, split it by phone if there are ever hundreds of requests a second
 */
export class Limits extends DurableObject {
	constructor(ctx: DurableObjectState, env: Env) {
		super(ctx, env);
		ctx.storage.sql.exec(
			"CREATE TABLE IF NOT EXISTS used (day TEXT, key TEXT, n INTEGER, PRIMARY KEY (day, key))",
		);
		ctx.storage.sql.exec(
			"CREATE TABLE IF NOT EXISTS reports (id INTEGER PRIMARY KEY, day TEXT, reason TEXT, plan TEXT)",
		);
	}

	/** Uses one of each, or uses nothing and returns the key that has run out. */
	async take(limits: Array<Limit>): Promise<string | null> {
		const day = dayNow();
		for (const { key, most } of limits) {
			const [row] = this.ctx.storage.sql
				.exec<{ n: number }>("SELECT n FROM used WHERE day = ? AND key = ?", day, key)
				.toArray();
			if ((row?.n ?? 0) >= most) {
				return key;
			}
		}
		for (const { key } of limits) {
			this.ctx.storage.sql.exec(
				"INSERT INTO used VALUES (?, ?, 1) ON CONFLICT DO UPDATE SET n = n + 1",
				day,
				key,
			);
		}
		if ((await this.ctx.storage.getAlarm()) === null) {
			await this.ctx.storage.setAlarm(Date.now() + 24 * 3_600_000);
		}
		return null;
	}

	/** After a failed plan, the phone gets its turn back. The app's daily total does not, because the AI may have charged for it. */
	giveBack(key: string) {
		this.ctx.storage.sql.exec(
			"UPDATE used SET n = n - 1 WHERE day = ? AND key = ? AND n > 0",
			dayNow(),
			key,
		);
	}

	report(reason: string, plan: string) {
		this.ctx.storage.sql.exec(
			"INSERT INTO reports (day, reason, plan) VALUES (?, ?, ?)",
			dayNow(),
			reason,
			plan,
		);
		this.ctx.storage.sql.exec(
			"DELETE FROM reports WHERE id <= (SELECT max(id) FROM reports) - 500",
		);
	}

	/** Forgets phone codes and internet addresses from earlier days. */
	override async alarm() {
		this.ctx.storage.sql.exec("DELETE FROM used WHERE day < ?", dayNow());
		const [left] = this.ctx.storage.sql.exec("SELECT 1 FROM used LIMIT 1").toArray();
		if (left) {
			await this.ctx.storage.setAlarm(Date.now() + 24 * 3_600_000);
		}
	}
}
