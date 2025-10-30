"use client";

export default function QuotationPreview({ form }) {
  const totalAmount = form.items.reduce(
    (acc, item) => acc + Number(item.price || 0),
    0
  );

  // Helper to format date as dd/MM/yyyy
  const formatDate = (dateStr) => {
    if (!dateStr) return "—";
    const date = new Date(dateStr);
    if (isNaN(date)) return "—";
    return date.toLocaleDateString("en-GB");
  };

  return (
    <div id="quotation-preview" className="bg-white p-8">
      <h2 className="text-2xl font-bold text-center mb-4">
        Quotation #{form.quotationNumber || "—"}
      </h2>

      <div className="flex justify-between mb-4 text-sm">
        <div className="flex gap-3">
          <div className="font-bold text-gray-700">
            <div>Client:</div>
            <div>Country:</div>
          </div>
          <div>
            <div>{form.clientName || "—"}</div>
            <div>{form.clientCountry || "—"}</div>
          </div>
        </div>

        <div className="flex gap-3">
          <div className="font-bold text-gray-700">
            <div>Issue Date:</div>
            <div>Expiration Date:</div>
          </div>
          <div>
            <div>{formatDate(form.issueDate)}</div>
            <div>{formatDate(form.dueDate)}</div>
          </div>
        </div>
      </div>

      <h3 className="text-lg font-semibold mt-4 mb-2">
        {form.title || "Project Title"}
      </h3>
      <p className="text-sm mb-4">Deadline: {form.deadlineDays || 0} days</p>

      <table className="w-full text-sm border-b border-black table-fixed">
        <thead>
          <tr className="text-left  border-y-2 border-black">
            <th className="pl-2 w-[25%] align-middle">Title</th>
            <th className="pl-2 w-[60%] align-middle">Description</th>
            <th className="w-[15%] text-center align-middle">Price</th>
          </tr>
        </thead>
        <tbody>
          {form.items.map((item, index) => (
            <tr key={index} className="border-b border-black">
              <td className="py-2 pl-2 w-[25%] align-middle font-medium">
                {item.title || "—"}
              </td>
              <td className="py-2 pl-2 w-[60%] align-middle text-justify">
                {item.description || "—"}
              </td>
              <td className="py-2 pl-0 w-[15%] align-middle font-semibold text-center">
                {item.price || 0} USD
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      <div className="text-right mt-4">
        <p className="text-lg font-bold">Total: {totalAmount} USD</p>
      </div>
    </div>
  );
}
