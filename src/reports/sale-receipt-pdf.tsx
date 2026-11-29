"use client";

import React from "react";
import { Document, Page, StyleSheet, Text, View } from "@react-pdf/renderer";
import type { ReconciliationBreakdown } from "@/finance/types";

const styles = StyleSheet.create({
  page: {
    padding: 32,
    backgroundColor: "#FAF8F2",
    color: "#25342C",
    fontSize: 11,
  },
  header: {
    borderBottomWidth: 2,
    borderBottomColor: "#245C43",
    paddingBottom: 10,
    marginBottom: 16,
  },
  brand: {
    fontSize: 20,
    fontWeight: 700,
    color: "#245C43",
  },
  tagline: {
    fontSize: 10,
    color: "#516158",
    marginTop: 2,
  },
  section: {
    backgroundColor: "#FFFFFF",
    borderRadius: 8,
    padding: 14,
    borderWidth: 1,
    borderColor: "#D9E2DA",
    marginBottom: 12,
  },
  title: {
    fontSize: 13,
    fontWeight: 700,
    marginBottom: 8,
    color: "#245C43",
  },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 4,
    borderBottomWidth: 1,
    borderBottomColor: "#E9F2E9",
  },
  totalRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingTop: 8,
    marginTop: 4,
    fontWeight: 700,
    fontSize: 12,
  },
  footer: {
    marginTop: 18,
    fontSize: 9,
    color: "#516158",
  },
});

export interface SaleReceiptPdfProps {
  cropName: string;
  generatedAt: string;
  breakdown: ReconciliationBreakdown;
}

export function SaleReceiptPdf({
  cropName,
  generatedAt,
  breakdown,
}: SaleReceiptPdfProps) {
  return (
    <Document>
      <Page size="A4" style={styles.page}>
        <View style={styles.header}>
          <Text style={styles.brand}>Mandi Nyay</Text>
          <Text style={styles.tagline}>
            Har Fasal Ka Sahi Hisaab • Official Reconciliation Summary
          </Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.title}>Sale Summary: {cropName}</Text>
          <View style={styles.row}>
            <Text>Generated On</Text>
            <Text>{generatedAt}</Text>
          </View>
          <View style={styles.row}>
            <Text>Outcome</Text>
            <Text>{breakdown.outcome.replace(/_/g, " ")}</Text>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.title}>Financial Breakdown (INR)</Text>
          <View style={styles.row}>
            <Text>Gross Amount</Text>
            <Text>Rs. {breakdown.grossAmount}</Text>
          </View>
          <View style={styles.row}>
            <Text>Quantity Deduction</Text>
            <Text>- Rs. {breakdown.quantityDeductionAmount}</Text>
          </View>
          <View style={styles.row}>
            <Text>Monetary Deductions</Text>
            <Text>- Rs. {breakdown.monetaryDeductionAmount}</Text>
          </View>
          <View style={styles.totalRow}>
            <Text>Expected Payment</Text>
            <Text>Rs. {breakdown.expectedPayment}</Text>
          </View>
          <View style={styles.row}>
            <Text>Total Received</Text>
            <Text>Rs. {breakdown.totalReceived}</Text>
          </View>
          <View style={styles.totalRow}>
            <Text>Difference</Text>
            <Text>Rs. {breakdown.difference}</Text>
          </View>
        </View>

        <Text style={styles.footer}>
          Calculated deterministically by Mandi Nyay backend engine.
        </Text>
      </Page>
    </Document>
  );
}
