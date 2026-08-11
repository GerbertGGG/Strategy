import { relations } from "drizzle-orm";
import {
  battles,
  checkIns,
  financialLines,
  financialUploads,
  goals,
  keyResultCheckIns,
  keyResults,
  kpiValues,
  kpis,
  milestones,
} from "./schema";

export const goalsRelations = relations(goals, ({ many }) => ({
  battles: many(battles),
}));

export const battlesRelations = relations(battles, ({ one, many }) => ({
  goal: one(goals, { fields: [battles.goalId], references: [goals.id] }),
  keyResults: many(keyResults),
  milestones: many(milestones),
  checkIns: many(checkIns),
}));

export const keyResultsRelations = relations(keyResults, ({ one, many }) => ({
  battle: one(battles, { fields: [keyResults.battleId], references: [battles.id] }),
  checkIns: many(keyResultCheckIns),
}));

export const milestonesRelations = relations(milestones, ({ one }) => ({
  battle: one(battles, { fields: [milestones.battleId], references: [battles.id] }),
}));

export const checkInsRelations = relations(checkIns, ({ one, many }) => ({
  battle: one(battles, { fields: [checkIns.battleId], references: [battles.id] }),
  keyResultValues: many(keyResultCheckIns),
}));

export const keyResultCheckInsRelations = relations(keyResultCheckIns, ({ one }) => ({
  checkIn: one(checkIns, { fields: [keyResultCheckIns.checkInId], references: [checkIns.id] }),
  keyResult: one(keyResults, { fields: [keyResultCheckIns.keyResultId], references: [keyResults.id] }),
}));

export const kpisRelations = relations(kpis, ({ many }) => ({
  values: many(kpiValues),
}));

export const kpiValuesRelations = relations(kpiValues, ({ one }) => ({
  kpi: one(kpis, { fields: [kpiValues.kpiId], references: [kpis.id] }),
  upload: one(financialUploads, { fields: [kpiValues.uploadId], references: [financialUploads.id] }),
}));

export const financialUploadsRelations = relations(financialUploads, ({ many }) => ({
  lines: many(financialLines),
  kpiValues: many(kpiValues),
}));

export const financialLinesRelations = relations(financialLines, ({ one }) => ({
  upload: one(financialUploads, { fields: [financialLines.uploadId], references: [financialUploads.id] }),
}));
