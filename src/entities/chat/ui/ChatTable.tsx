import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
} from '../../../shared/ui/table/Table';
import type { ChatTableData } from '../model/types';

export function ChatTable({ data: { caption, columns, rows, footer } }: { data: ChatTableData }) {
  return (
    <Table>
      <TableCaption>{caption}</TableCaption>
      <TableHeader>
        <TableRow>
          {columns.map((column, index) => <TableHead key={index} scope="col">{column}</TableHead>)}
        </TableRow>
      </TableHeader>
      <TableBody>
        {rows.map((row, index) => (
          <TableRow key={index}>
            {row.map((cell, cellIndex) => <TableCell key={cellIndex}>{cell}</TableCell>)}
          </TableRow>
        ))}
      </TableBody>
      {footer && (
        <TableFooter>
          <TableRow>
            {footer.map((cell, index) => <TableCell key={index}>{cell}</TableCell>)}
          </TableRow>
        </TableFooter>
      )}
    </Table>
  );
}
