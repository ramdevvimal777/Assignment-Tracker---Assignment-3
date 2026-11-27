require('dotenv').config({
  path: path.join(__dirname,'.env')
});
let express = require('express');
let path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

app.set('view engine', 'ejs')
app.use(express.static(path.join(__dirname,'public')));
app.use(express.urlencoded({extended: true}));
app.get('/',(req, res) => {
    res.render('index');
});

app.listen(PORT, () =>{
    console.log(`Server running at http://localhost:${PORT}`);

});
