// features/properties/components/utility-bills-table.tsx
import { Card, CardTitle, CardContent, CardHeader, CardAction } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { formatCurrency, formatMonthLabel } from "@/features/properties/format";
import type { UtilityBill } from "@/features/properties/queries";
import { UtilityBillsEditDialog } from "./utility-bills-edit-dialog";

type UtilityBillsTableProps = {
    utilityBills: UtilityBill[];
    month: string;
};

export function UtilityBillsTable({ utilityBills, month }: UtilityBillsTableProps) {
    if (utilityBills.length === 0) {
        return (
            <p className="text-sm text-muted-foreground">
                No utility bills for {formatMonthLabel(month)}.
            </p>
        );
    }

    return (
        <Card>
            <CardHeader>
                <CardTitle>Utility Bills</CardTitle>
                <CardAction>
                    <UtilityBillsEditDialog utilityBills={utilityBills} />
                </CardAction>
            </CardHeader>
            <CardContent>
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>Account</TableHead>
                            <TableHead>Category</TableHead>
                            <TableHead>Amount</TableHead>
                            <TableHead>Notes</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {utilityBills.map((bill) => {
                            const account = bill.utility_account;
                            return (
                                <TableRow key={bill.id}>
                                    <TableCell>{account.name}</TableCell>
                                    <TableCell>{account.utility_category.display_name}</TableCell>
                                    <TableCell>{formatCurrency(bill.amount)}</TableCell>
                                    <TableCell>{bill.notes ?? ""}</TableCell>
                                </TableRow>
                            );
                        })}
                    </TableBody>
                </Table>
            </CardContent>
        </Card>
    );
}
