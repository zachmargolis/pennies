import { descending as d3Descending, ascending as d3Ascending, group as d3Group } from "d3-array";
import { ThPerson } from "./th-person";
import { Row } from "../data";
import { DataContext, Division, toDivision } from "../context/data-context";
import { useContext, useMemo } from "preact/hooks";
import { COMMAS_FORMAT } from "../formats";

export function AllTimeTable({ data }: { data: Row[] }) {
  const { division } = useContext(DataContext);
  const allYears = Array.from(new Set(data.map(({ timestamp }) => timestamp.getFullYear()))).sort();

  const byPersonByYear = useMemo(
    () =>
      d3Group(
        data.filter(
          ({ person }) => division === Division.FRIENDS || toDivision(person) === division,
        ),
        (d) => d.person,
        (d) => d.timestamp.getFullYear(),
      ),
    [data, division],
  );

  const rows = Array.from(byPersonByYear.entries()).sort(
    ([personA, byYearA], [personB, byYearB]) =>
      d3Ascending(toDivision(personA), toDivision(personB)) ||
      d3Descending(
        Array.from(byYearA.values()).reduce((sum, rows) => sum + rows.length, 0),
        Array.from(byYearB.values()).reduce((sum, rows) => sum + rows.length, 0),
      ) ||
      d3Ascending(personA, personB),
  );

  return (
    <table className="width-min100p">
      <thead>
        <tr>
          <th scope="col">Person</th>
          {allYears.map((year) => (
            <th scope="col">{year}</th>
          ))}
          <th scope="col">Total</th>
        </tr>
      </thead>
      <tbody>
        {rows.map(([person, byYear]) => {
          return (
            <tr>
              <ThPerson person={person} />
              {allYears.map((year) => (
                <td>
                  {byYear.get(year)
                    ? COMMAS_FORMAT((byYear.get(year) as object[]).length)
                    : undefined}
                </td>
              ))}
              <td>
                <strong>
                  {byYear.size
                    ? COMMAS_FORMAT(Array.from(byYear.values()).flatMap((rows) => rows).length)
                    : undefined}
                </strong>
              </td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}
