"use client";

import { Activity, CalendarDays, Ruler, Scale } from "lucide-react";
import type { FormEvent } from "react";
import { useCreateBmiRecord, useMyBmiRecords } from "@/hooks/use-api";
import { Button, Card, Input, Label } from "@/components/ui";
import type { BmiRecord } from "@/lib/types";

function bmiCategory(bmi: number): string {
  if (bmi < 18.5) return "Underweight";
  if (bmi < 25) return "Healthy range";
  if (bmi < 30) return "Overweight";
  return "Obesity range";
}

function BmiEntry({ record }: { record: BmiRecord }) {
  return (
    <li className="flex items-center justify-between gap-3 border-b border-white/5 py-3 last:border-0">
      <div>
        <p className="flex items-center gap-1.5 text-xs text-zinc-400">
          <CalendarDays className="h-3.5 w-3.5" />
          {new Date(record.created_at).toLocaleDateString()}
        </p>
        <p className="mt-1 text-xs text-zinc-500">
          {Number(record.height_cm).toFixed(1)} cm ·{" "}
          {Number(record.weight_kg).toFixed(1)} kg
        </p>
      </div>
      <p className="text-right font-bold text-white">
        {Number(record.bmi).toFixed(1)}
        <span className="ml-1 text-xs font-medium text-zinc-400">BMI</span>
      </p>
    </li>
  );
}

export function BmiCalculator() {
  const records = useMyBmiRecords();
  const createRecord = useCreateBmiRecord();
  const history = records.data ?? [];
  const latest = history[0];

  const saveRecord = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    createRecord.mutate({
      height_cm: Number(formData.get("height_cm")),
      weight_kg: Number(formData.get("weight_kg")),
    });
  };

  return (
    <section
      className="mt-6 grid gap-4 md:grid-cols-2"
      aria-labelledby="bmi-title"
    >
      <Card>
        <div className="flex items-center gap-2">
          <Activity className="h-5 w-5 text-brand-300" />
          <h2 id="bmi-title" className="text-lg font-bold text-white">
            BMI calculator
          </h2>
        </div>
        <p className="mt-1 text-sm text-zinc-400">
          Enter your height and weight to calculate and save a BMI record.
        </p>

        <form className="mt-5 space-y-4" onSubmit={saveRecord}>
          <div>
            <Label htmlFor="height-cm">Height (cm)</Label>
            <div className="relative">
              <Ruler className="pointer-events-none absolute top-3.5 left-3.5 h-4 w-4 text-zinc-500" />
              <Input
                id="height-cm"
                name="height_cm"
                type="number"
                min="50"
                max="300"
                step="0.1"
                required
                placeholder="e.g. 170"
                className="pl-10"
              />
            </div>
          </div>
          <div>
            <Label htmlFor="weight-kg">Weight (kg)</Label>
            <div className="relative">
              <Scale className="pointer-events-none absolute top-3.5 left-3.5 h-4 w-4 text-zinc-500" />
              <Input
                id="weight-kg"
                name="weight_kg"
                type="number"
                min="2"
                max="500"
                step="0.1"
                required
                placeholder="e.g. 65"
                className="pl-10"
              />
            </div>
          </div>
          <Button type="submit" disabled={createRecord.isPending}>
            {createRecord.isPending ? "Saving…" : "Calculate & save"}
          </Button>
        </form>

        {latest && (
          <div className="mt-5 rounded-xl border border-brand-400/30 bg-brand-400/[0.07] p-4">
            <p className="text-xs font-semibold tracking-wider text-zinc-400 uppercase">
              Latest BMI
            </p>
            <p className="mt-1 text-3xl font-extrabold text-white">
              {Number(latest.bmi).toFixed(1)}
            </p>
            <p className="mt-1 text-sm text-brand-300">
              {bmiCategory(Number(latest.bmi))}
            </p>
          </div>
        )}
        <p className="mt-4 text-xs leading-relaxed text-zinc-500">
          BMI is a general screening measure for adults and is not a medical
          diagnosis.
        </p>
      </Card>

      <Card>
        <h2 className="text-lg font-bold text-white">BMI history</h2>
        <p className="mt-1 text-sm text-zinc-400">
          Your latest saved measurements.
        </p>
        {records.isLoading ? (
          <p className="mt-5 text-sm text-zinc-500">Loading BMI records…</p>
        ) : records.isError ? (
          <div className="mt-5">
            <p className="text-sm text-red-400">
              Couldn’t load your BMI records.
            </p>
            <Button
              className="mt-3"
              size="sm"
              variant="outline"
              onClick={() => void records.refetch()}
            >
              Try again
            </Button>
          </div>
        ) : history.length ? (
          <ul className="mt-3">
            {history.slice(0, 10).map((record) => (
              <BmiEntry key={record.id} record={record} />
            ))}
          </ul>
        ) : (
          <p className="mt-5 text-sm text-zinc-500">
            No BMI records yet. Add your measurements to get started.
          </p>
        )}
      </Card>
    </section>
  );
}
