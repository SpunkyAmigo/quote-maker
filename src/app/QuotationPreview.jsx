"use client";

export default function QuotationPreview({ form }) {
  const totalAmount = form.items.reduce((acc, item) => acc + Number(item.price || 0), 0);

  return (
    <div id="quotation-preview" className="bg-white p-8">
      <h2 className="text-2xl font-bold text-center mb-4">
        Quotation #{form.quotationNumber || "—"}
      </h2>

      <div className="flex justify-between mb-4 text-sm">
        <div>
          <p><b>Issue Date:</b> {form.issueDate}</p>
          <p><b>Due Date:</b> {form.dueDate}</p>
        </div>
        <div className="text-right">
          <p><b>Client:</b> {form.clientName || "—"}</p>
          <p><b>Country:</b> {form.clientCountry || "—"}</p>
        </div>
      </div>

      <h3 className="text-lg font-semibold mt-4 mb-2">{form.title || "Project Title"}</h3>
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
              <td className="py-2 pl-2 w-[25%] align-middle font-medium">{item.title || "—"}</td>
              <td className="py-2 pl-2 w-[60%] align-middle text-justify">{item.description || "—"}</td>
              <td className="py-2 pl-0 w-[15%] align-middle font-semibold text-center">{item.price || 0} USD</td>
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
