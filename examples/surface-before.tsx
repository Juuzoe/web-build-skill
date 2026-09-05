// examples/surface-before.tsx
//
// The loads board as a build produces it by default. This is not a strawman — it is
// what you get when every decision is deferred. It compiles, it demos, and it is
// wrong in 21 ways that a user hits within a minute.
//
// Tells annotated inline as [A<n>]. Compare with surface-after.tsx.

import { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Loader2, MoreHorizontal, TrendingUp } from 'lucide-react'          // [A122] barrel import

export default function LoadsPage() {
  const [loads, setLoads] = useState<any[]>([])                            // [A121] any
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')                                 // [A93] not in the URL
  const [status, setStatus] = useState('all')                              // [A93] not in the URL
  const [sortBy, setSortBy] = useState('pickup')                           // [A93] not in the URL

  useEffect(() => {                                                        // [A117] fetch in effect:
    fetch('/api/loads')                                                    //       waterfalls, races,
      .then((r) => r.json())                                               //       double-fires, no cache,
      .then((d) => { setLoads(d); setLoading(false) })                     //       no error path at all
  }, [])

  const filtered = loads
    .filter((l) => status === 'all' || l.status === status)
    .filter((l) => l.number.includes(search))

  if (loading) {
    return (                                                               // [A61] centered spinner
      <div className="flex h-96 items-center justify-center">              // [A62] and the layout
        <Loader2 className="h-8 w-8 animate-spin text-gray-400" />         //       shifts when data lands
      </div>
    )
  }

  return (
    <div className="space-y-6 p-8">
      <h1 className="text-3xl font-bold">Dashboard</h1>                    {/* [A1][A106] */}

      {/* [A14] the four-stat row, the single most recognizable generated shape there is */}
      <div className="grid grid-cols-4 gap-4">
        {[
          { label: 'Total Loads', value: '1,284', change: '+12.5%' },      // [A102] fabricated
          { label: 'Active', value: '342', change: '+4.3%' },              // [A20] no time range
          { label: 'Revenue', value: '$284,120', change: '+18.2%' },       // [A23] no locale format
          { label: 'On Time', value: '99.2%', change: '+0.4%' },           // [A102] fabricated
        ].map((s) => (
          <Card key={s.label}>                                            {/* [A17] everything a card */}
            <CardHeader className="pb-2">
              <CardTitle className="text-sm text-gray-500">{s.label}</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{s.value}</div>
              <p className="flex items-center text-xs text-green-600">
                <TrendingUp className="mr-1 h-3 w-3" />
                {s.change} from last month                                {/* [A14] the green up-arrow */}
              </p>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card>                                                              {/* [A18] card inside the page,
                                                                                 wrapping cards above */}
        <CardHeader>
          <CardTitle>Recent Loads</CardTitle>                             {/* [A22] duplicates the list */}
        </CardHeader>
        <CardContent>
          <div className="mb-4 flex gap-2">
            <input
              placeholder="Search loads..."                               // [A43] placeholder-as-label
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="rounded-md border px-3 py-2"                     // [A109] default radius
            />
            <select value={status} onChange={(e) => setStatus(e.target.value)}>
              <option value="all">All</option>
              <option value="covered">Covered</option>
              <option value="late">Late</option>
            </select>
          </div>

          {filtered.length === 0 ? (
            <div className="py-12 text-center text-gray-500">No data</div> // [A63] and [A64]: one
          ) : (                                                            //       component for both
            <table className="w-full">                                     //       empty cases
              <thead>                                                      {/* [A34] not sticky */}
                <tr className="border-b">
                  {['Load', 'Driver', 'Pickup', 'Delivery', 'Rate', 'Status', ''].map((h) => (
                    <th key={h}
                        className="p-2 text-left text-sm text-gray-500"     // [A24] everything left,
                        onClick={() => setSortBy(h)}>                       //       including Rate
                      {h}                                                   // [A28] every column sorts
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtered.map((l) => (
                  <tr key={l.id} className="border-b hover:bg-gray-50">
                    <td className="p-2">{l.number}</td>
                    <td className="p-2">{l.driver}</td>                    {/* [A32] blank when unassigned */}
                    <td className="p-2">{l.pickupAt}</td>                  {/* [A27] raw ISO string */}
                    <td className="p-2">{l.deliveryAt}</td>
                    <td className="p-2">${l.rate}</td>                     {/* [A25] no tabular-nums */}
                    <td className="p-2">
                      <span className={
                        l.status === 'late' ? 'text-red-600' : 'text-green-600'
                      }>{l.status}</span>                                  {/* [A111] colour only */}
                    </td>
                    <td className="p-2">
                      <div onClick={() => openMenu(l.id)}                  {/* [A90] div with onClick */}
                           className="cursor-pointer opacity-0 group-hover:opacity-100">
                        <MoreHorizontal />                                 {/* [A91] hover-only */}
                      </div>                                               {/* [A35] every action buried */}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </CardContent>
      </Card>
    </div>
  )
}

// Tells present: A1 A14 A17 A18 A20 A22 A23 A24 A25 A27 A28 A32 A34 A35 A43 A61 A62 A63
//                A64 A90 A91 A93 A102 A106 A109 A111 A117 A121 A122
//
// Missing entirely, which is worse than any of the above:
//   - error state (A65, A66)          the fetch has no .catch
//   - forbidden / not-found (A74)
//   - offline (A69)
//   - optimistic reassign (A70)
//   - keyboard path (A87)
//   - focus styling (A88)
//
// raw = 3(8) + 2(13) + 1(8) = 58   →   Slop Index = round(100 × 58/98) = 59
