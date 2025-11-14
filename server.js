const express = require('express');
const bodyParser = require('body-parser');
const nodemailer = require('nodemailer');
const cors = require('cors');

const app = express();
app.use(bodyParser.json());
app.use(cors());

const transporter = nodemailer.createTransport({
    service: 'Gmail',
    auth: {
        user: 'shashireddy1908@gmail.com',
        pass: 'nopnweclvtfurujl'  // Use the generated app password
    }
});

function generateEmailHTML(orderDetails) {
    const { email, mobileno, firstname, lastname, cart, totalPrice, orderId } = orderDetails;

    let cartItems = cart.map(item => `
        <tr>
            <td>${item.name}</td>
            <td>${item.price}</td>
            <td>${item.quantity || 1}</td>
            <td>${(item.price * (item.quantity || 1)).toFixed(2)}</td>
        </tr>
    `).join('');

    return `
        <h1>Order Confirmation from FoodTime - ${orderId}</h1>
        <p>Thank you for your order, ${firstname} ${lastname}!</p>
        <p><strong>Order Details:</strong></p>
        <table border="1" cellpadding="10" cellspacing="0" style="border-collapse: collapse; width: 100%;">
            <thead>
                <tr>
                    <th>Item</th>
                    <th>Price</th>
                    <th>Quantity</th>
                    <th>Subtotal</th>
                </tr>
            </thead>
            <tbody>
                ${cartItems}
            </tbody>
            <tfoot>
                <tr>
                    <td colspan="3" style="text-align: right;"><strong>Total Price:</strong></td>
                    <td>${totalPrice}</td>
                </tr>
            </tfoot>
        </table>
        <p><strong>Contact Information:</strong></p>
        <p>Name: ${firstname} ${lastname}</p>
        <p>Email: ${email}</p>
        <p>Mobile No: ${mobileno}</p>
        <p>Order ID: ${orderId}</p>
        <p>We hope you enjoy your meal!</p>
    `;
}



app.post('/send-email', (req, res) => {
    const orderDetails = req.body;

    console.log('Received order details:', orderDetails);

    const managerMailOptions = {
        from: 'FoodTime',
        to: 'shashireddy1908@gmail.com', // Manager's email
        subject: `New Order: ${orderDetails.orderId}`,
        html: generateEmailHTML(orderDetails)
    };

    const customerMailOptions = {
        from: 'FoodTime',
        to: orderDetails.email, // Customer's email
        subject: `Order Confirmation: ${orderDetails.orderId}`,
        html: generateEmailHTML(orderDetails)
    };

    transporter.sendMail(managerMailOptions, (error, info) => {
        if (error) {
            console.error('Error sending manager email:', error);
            return res.status(500).json({ error: 'Failed to send manager email' });
        }
        console.log('Manager email sent:', info.response);
        transporter.sendMail(customerMailOptions, (error, info) => {
            if (error) {
                console.error('Error sending customer email:', error);
                return res.status(500).json({ error: 'Failed to send customer email' });
            }
            console.log('Customer email sent:', info.response);
            res.status(200).json({ message: 'Emails sent successfully' });
        });
    });
});

app.listen(3000, () => {
    console.log('Server started on port 3000');
});
