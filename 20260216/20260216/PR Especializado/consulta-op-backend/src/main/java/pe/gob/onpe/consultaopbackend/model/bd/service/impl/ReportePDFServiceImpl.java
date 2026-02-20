package pe.gob.onpe.consultaopbackend.model.bd.service.impl;

import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

@Slf4j
@Service
public class ReportePDFServiceImpl //implements ReportePDFService
{

//    @Autowired
//    private ApplicationContext ctx;

 /*public ByteArrayOutputStream generarReporte() throws InvalidFormatException, IOException, URISyntaxException {

    Resource resource = ctx.getResource("classpath:/reportes/EJEMPLO.docx");
     File file = resource.getFile();
     XWPFDocument doc = new XWPFDocument(OPCPackage.open(file));

     HashMap<String, String> map = new HashMap<>();
     map.put("#DATO", "EJEMPLO FINAL");
     map.put("#DATO_1", "EJEMPLO FINAL 1");
     map.put("#DATO_2", "EJEMPLO FINAL 2");
     replaceTextFor(doc,map);

     List<ReporteDto> lista = Arrays.asList(
             ReporteDto.builder().campo1("Jan 2020").campo2(String.valueOf(1200.30)).campo3("Jan 2020").campo4("Jan 2020").campo5("Jan 2020").build(),
             ReporteDto.builder().campo1("Feb 2020").campo2(String.valueOf(1200.30)).campo3("Feb 2020").campo4("Feb 2020").campo5("Feb 2020").build(),
             ReporteDto.builder().campo1("Mar 2020").campo2(String.valueOf(1200.30)).campo3("Mar 2020").campo4("Mar 2020").campo5("Mar 2020").build(),
             ReporteDto.builder().campo1("Apr 2020").campo2(String.valueOf(1200.30)).campo3("Apr 2020").campo4("Apr 2020").campo5("Apr 2020").build(),
             ReporteDto.builder().campo1("May 2020").campo2(String.valueOf(1500.70)).campo3("May 2020").campo4("May 2020").campo5("May 2020").build(),
             ReporteDto.builder().campo1("Jun 2020").campo2(String.valueOf(1500.70)).campo3("Jun 2020").campo4("Jun 2020").campo5("Jun 2020").build()
     );

     replaceTable(doc,lista);
     //FileOutputStream out = new FileOutputStream("d:\\\\output.docx");
     //doc.write(out);

     //ConvertToPDF("d:\\\\output.docx","d:\\\\output.pdf");

     ByteArrayOutputStream outPDF = new ByteArrayOutputStream();

     PdfOptions options = PdfOptions.create();

     //options.setConfiguration();
     PdfConverter.getInstance().convert(doc, outPDF, options);

     doc.close();
     //out.close();
     outPDF.close();

     return outPDF;

 }*/
    /*private void replaceTextFor(XWPFDocument doc, HashMap map) {
        doc.getParagraphs().forEach(p -> p.getRuns().forEach(run -> {
            String text = run.text();
            map.forEach((findText, replaceText) -> {
                if (text.contains((String) findText)) {
                    run.setText(text.replace((String) findText, (String) replaceText), 0);
                }
            });
        }));
    }*/

    /*public void ConvertToPDF(String docPath, String pdfPath) throws IOException {
        try {
            InputStream doc = new FileInputStream(new File(docPath));
            XWPFDocument document = new XWPFDocument(doc);
            PdfOptions options = PdfOptions.create();
            OutputStream out = new FileOutputStream(new File(pdfPath));
            PdfConverter.getInstance().convert(document, out, options);

        } finally {

        }
 }*/
    /*public void replaceTable(XWPFDocument doc, List<ReporteDto> lista) {
        XWPFTable table = doc.getTableArray(0);
        int templateRowId = 1;
        XWPFTableRow rowTemplate = table.getRow(templateRowId);

        lista.forEach(salaryRecord -> {

            CTRow ctrow = null;
            try {
                ctrow = CTRow.Factory.parse(rowTemplate.getCtRow().newInputStream());
            } catch (IOException | XmlException e) {
                e.printStackTrace();
            }

            XWPFTableRow newRow = new XWPFTableRow(ctrow, table);

            newRow.getCell(0).getParagraphArray(0).getRuns().get(0).setText(salaryRecord.getCampo1(), 0);
            newRow.getCell(1).getParagraphArray(0).getRuns().get(0).setText(salaryRecord.getCampo2(), 0);
            newRow.getCell(2).getParagraphArray(0).getRuns().get(0).setText(salaryRecord.getCampo3(), 0);
            newRow.getCell(3).getParagraphArray(0).getRuns().get(0).setText(salaryRecord.getCampo4(), 0);
            newRow.getCell(4).getParagraphArray(0).getRuns().get(0).setText(salaryRecord.getCampo5(), 0);

            table.addRow(newRow);
        });

        table.removeRow(templateRowId);
    }*/

}
