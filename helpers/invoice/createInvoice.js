const fs = require("fs");
const puppeteer = require("puppeteer");
const path = require("path");

const axios = require("axios")

// Read the HTML template
const templatePath = path.join(__dirname, "invoice.html");
const htmlTemplate = fs.readFileSync(templatePath, "utf8");

// Function to convert number to words (for total amount)
function numberToWords(num) {
  const units = [
    "",
    "One",
    "Two",
    "Three",
    "Four",
    "Five",
    "Six",
    "Seven",
    "Eight",
    "Nine",
  ];
  const teens = [
    "Ten",
    "Eleven",
    "Twelve",
    "Thirteen",
    "Fourteen",
    "Fifteen",
    "Sixteen",
    "Seventeen",
    "Eighteen",
    "Nineteen",
  ];
  const tens = [
    "",
    "",
    "Twenty",
    "Thirty",
    "Forty",
    "Fifty",
    "Sixty",
    "Seventy",
    "Eighty",
    "Ninety",
  ];

  if (num === 0) return "Zero";

  function convertLessThanThousand(n) {
    let result = "";
    if (n >= 100) {
      result += units[Math.floor(n / 100)] + " Hundred ";
      n %= 100;
    }
    if (n >= 20) {
      result += tens[Math.floor(n / 10)] + " ";
      n %= 10;
    } else if (n >= 10) {
      result += teens[n - 10] + " ";
      n = 0;
    }
    if (n > 0) {
      result += units[n] + " ";
    }
    return result;
  }

  let result = "";
  if (num >= 10000000) {
    result += convertLessThanThousand(Math.floor(num / 10000000)) + "Crore ";
    num %= 10000000;
  }
  if (num >= 100000) {
    result += convertLessThanThousand(Math.floor(num / 100000)) + "Lakh ";
    num %= 100000;
  }
  if (num >= 1000) {
    result += convertLessThanThousand(Math.floor(num / 1000)) + "Thousand ";
    num %= 1000;
  }
  if (num > 0) {
    result += convertLessThanThousand(num);
  }
  return result.trim() + " Only";
}

async function getBase64ImageFromUrl(url) {
  const response = await axios.get(url, { responseType: "arraybuffer" });
  return `data:image/png;base64,${Buffer.from(response.data).toString("base64")}`;
}

// Function to generate PDF invoice and return buffer
async function generateInvoice(data) {
  try {
    // Calculate tax and total
    const price = parseFloat(data?.productPrice); // Assuming price is in format '$99.99'
    const taxRate = 0.18; // 18% IGST
    const taxAmount = (price).toFixed(2);
    const totalAmount = (price.toFixed(2));
    const iemei = data.iemei;
    const iemei2 = data.iemei2;
    const totalAmountInWords =
      numberToWords(Math.floor(totalAmount)) +
      (totalAmount % 1 !== 0
        ? " and " + Math.round((totalAmount % 1) * 100) + " Paise"
        : "");



    let deviceIdentifiers = '';
    if (data.iemei) {
      deviceIdentifiers += `<b>IMEI 1: ${data.iemei}</b><br>`;
      deviceIdentifiers += `<b>IMEI 2: ${data.iemei2}</b><br>`;
    }
    if (data.serialNumber) {
      deviceIdentifiers += `<b>Serial Number: ${data.serialNumber}</b><br>`;
    }

    const logoBase64 = await getBase64ImageFromUrl(
      "https://app.cashipe.com/admin/assets/images/logo.png"
    );
    // Replace placeholders with dynamic data
    let htmlContent = htmlTemplate
      .replace("{{logoUrl}}", logoBase64)
      .replace("{{order_id}}", data.orderId)
      .replace("{{pickupDate}}", data.pickupDate)
      .replace("{{customerName}}", data.customerName)
      .replace("{{address}}", data.address)
      .replace("{{product_name}}", data.product_name)
      .replace("{{varient_name}}", data.varient_name)
      .replace("{{deliveryDate}}", data.deliveryDate)
      .replace("{{productPrice}}", price.toFixed(2))
      .replace("{{taxAmount}}", taxAmount)
      .replace("{{totalAmount}}", totalAmount)
      .replace("{{totalAmountInWords}}", totalAmountInWords)
      .replace("{{deviceIdentifiers}}", deviceIdentifiers)
      .replace("{{adjustmentAmont}}", data.adjustmentAmont ? data.adjustmentAmont : 0);

    // Launch Puppeteer
    const browser = await puppeteer.launch({
      headless: true,
      // args: ["--no-sandbox", "--disable-setuid-sandbox"],
      args: [
        "--no-sandbox",
        "--disable-setuid-sandbox",
        "--disable-dev-shm-usage",
        "--disable-gpu",
        "--no-zygote"
      ]
    });
    const page = await browser.newPage();

    // Set HTML content
    await page.setContent(htmlContent, { waitUntil: "domcontentloaded" });

    // Generate PDF as buffer
    const pdfBuffer = await page.pdf({
      format: "A4",
      margin: {
        top: "10mm",
        right: "10mm",
        bottom: "10mm",
        left: "10mm",
      },
      printBackground: true,
    });

    // Close browser
    await browser.close();

    return pdfBuffer;
  } catch (error) {
    throw new Error(`Error generating PDF: ${error.message}`);
  }
}

// Example usage
const invoiceData = {
  customerName: "John Doe",
  address: "123 Main St, City, Country",
  orderId: "ORD123456",
  productPrice: "$99.99",
  deliveryDate: "2025-05-20",
};

// Export the function
module.exports = generateInvoice;

/* 
// To use the function:
async function main() {
  try {
    const pdfBuffer = await generateInvoice(invoiceData);
    // Use the buffer, e.g., send it in a response or save it
    console.log('PDF buffer generated:', pdfBuffer.length, 'bytes');
  } catch (err) {
    console.error(err);
  }
}
main();
*/
