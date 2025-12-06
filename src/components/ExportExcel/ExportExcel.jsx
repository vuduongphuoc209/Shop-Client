import * as XLSX from "xlsx";
import { saveAs } from "file-saver";
import { Button, message } from "antd";

function ExportExcel({ data = [], fileName = "export", columnMapping = {} }) {
  const handleExport = () => {
    if (!data.length) {
      message.error("Không có dữ liệu để xuất!");
      return;
    }

    // Chuyển dữ liệu sang format hiển thị theo columnMapping
    const exportData = data.map((item) => {
      const obj = {};
      Object.entries(columnMapping).forEach(([key, label]) => {
        obj[label] = item[key];
      });
      return obj;
    });

    const worksheet = XLSX.utils.json_to_sheet(exportData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Data");

    const excelBuffer = XLSX.write(workbook, {
      bookType: "xlsx",
      type: "array",
    });

    const file = new Blob([excelBuffer], {
      type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    });

    saveAs(file, `${fileName}.xlsx`);
    message.success("Xuất Excel thành công!");
  };

  return (
    <Button type="primary" onClick={handleExport}>
      Export Excel
    </Button>
  );
}

export default ExportExcel;
