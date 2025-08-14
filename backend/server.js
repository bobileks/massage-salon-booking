let express = require('express');
let mysql = require('mysql2');
let bodyparser=require('body-parser');
const fs = require('fs');
const sharp=require('sharp');

const multer = require('multer');
const path = require('path');

let cors=require("cors");
const { body, validationResult } = require('express-validator');


let conn = mysql.createConnection({
  host: 'localhost',
  user: 'root',
  password: '123123',
  database: 'masazesql'
});

conn.connect(function(err) {
  if (err) {
    console.error('Connecting went wrong', err);
    return;
  }
  console.log('Connected with mysql2');
});

let app = express();
app.use(bodyparser.json());
app.use(bodyparser.urlencoded({extended:true}));
app.use(cors({
  origin: 'http://localhost:5173',
  methods: ['GET', 'POST', 'PUT','PATCH', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization'],
}));

let port = 3000;

app.use('/uploads', express.static('uploads'));

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
      cb(null, 'uploads/');
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    const filename = file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname);
    console.log(`Saving file as: ${filename}`);
    cb(null, filename);
  }
});
const upload = multer({ storage: storage });

const uploadDir = 'uploads';
if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir);
}

const convertToWebP = async (inputPath, outputPath) => {
  if (path.extname(inputPath).toLowerCase() === '.webp') {
    console.log('Fajl je već u WebP formatu, preskačem konverziju.');
    return;
  }

  try {
    await sharp(inputPath).toFormat('webp').toFile(outputPath);
    console.log(`Konverzija uspešna: ${inputPath} u ${outputPath}`);
  } catch (err) {
    console.error('Greška prilikom konverzije u WebP:', err);
    throw new Error('Konverzija nije uspela');
  }
};

const deleteFile = async (filePath) => {
  try {
    await fs.promises.unlink(filePath);
    console.log(`Fajl obrisan: ${filePath}`);
  } catch (err) {
    console.error('Greška prilikom brisanja originalnog fajla:', err);
    throw new Error('Brisanje fajla nije uspelo');
  }
};

app.post('/upload', upload.single('file'), async (req, res) => {
  console.log('Request received');
  if (!req.file) {
    console.log('No file uploaded');
    return res.status(400).json({ result: 'err', message: 'Nema fajla' });
  }

  const inputPath = req.file.path;
  const webpPath = inputPath.replace(path.extname(inputPath), '.webp');

  try {
    await convertToWebP(inputPath, webpPath);

    if (path.extname(inputPath).toLowerCase() !== '.webp') {
      await deleteFile(inputPath);
    }

    // Na kraju šaljemo odgovor
    res.json({ filePath: webpPath });
  } catch (err) {
    // Ako dođe do greške, vratimo odgovor sa greškom
    return res.status(500).json({ result: 'err', message: err.message });
  }
});

app.get('/users', function(req, res) {
  conn.query(`SELECT * FROM users`, function(err, results, fields) {
    if (err){
      res.json({"result":"err","message":err});
      return;
    }
    res.json({"result":"ok","data":results});
  });
});

app.post('/updateUser',function(req,res){
  let usr_id=req.body.usr_id;
  let email=req.body.usr_email;
  let ime=req.body.usr_ime;
  let level=req.body.usr_level;
  let banStatus=req.body.usr_banovan;

  conn.query(`UPDATE users
              SET usr_level=?, usr_email=?, usr_ime=?, usr_banovan=? WHERE usr_id = ?`,[level, email, ime, banStatus, usr_id],function(err,result,fields){
                if(err){
                  res.json({"result":"err","message":err});
                  return;
                }
                res.json({"result":"ok","data":result});

              })
})

app.get('/admini', function(req, res) {
  conn.query(`SELECT usr_id, usr_email, usr_ime FROM users WHERE usr_level=1;`, function(err, results, fields) {
    if (err){
      res.json({"result":"err","message":"there is no admins"});
      return;
    }
    res.json({"result":"ok","data":results});
  });
});
app.get("/services/popular",function(req,res){
  conn.query(`SELECT usluge.usl_id, usluge.usl_naziv, usluge.usl_opis, usluge.usl_slika
    FROM usluge
    JOIN rezervacijeusluge ON usluge.usl_id = rezervacijeusluge.usl_id
    GROUP BY usluge.usl_id
    ORDER BY COUNT(rezervacijeusluge.usl_id) DESC
    LIMIT 5;`,function(err,result,fields){
      if(err){
        res.json({"result":"err","message":"greska u bazi podataka"});
        return;
      }
      res.json({"result":"ok","data":result});
    })
})

app.post("/login", function(req,res) {
  let email=req.body.email;
  let pass=req.body.pass;
  if(email===undefined){
    res.json({"result":"err","message":"email is required"});
    return;
  }
  if(pass===undefined){
    res.json({"result":"err","message":"password is required"});
    return;
  }
  conn.query("SELECT usr_id, usr_email, usr_level, usr_ime, usr_banovan FROM users WHERE usr_email=? and usr_password=?",
    [email,pass],
    function(err,results,fields){
      if (err) {
        console.error("Database error", err);
        res.json({ "result": "err", "message": "database error" });
        return;
      }

      if(!results || results.length===0){
        res.json({"result":"err","message":"Invalid credentials"});
        return;
      }
      let user=results[0];
      if(user.usr_banovan===1){
        res.json({"result":"err","message":"Ovaj nalog je suspendovan"});
        return;
      }
      res.json({"result":"ok","data":user});

    }
  );
});

app.post('/registracija', [
  body('regEmail').isEmail().withMessage('Neispravan format e-mail adrese'),
  body('regPass').notEmpty().withMessage('Lozinka je obavezna'),
  body('regName').notEmpty().withMessage('Ime je obavezno')
], (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ result: 'err', message: errors.array() });
  }
  const regEmail = req.body.regEmail;
  const regPass = req.body.regPass;
  const regName = req.body.regName;

  conn.query("INSERT INTO users (usr_email, usr_password, usr_ime) VALUES (?,?,?)",
    [regEmail,regPass,regName],
    function(err,results,fields){
      if(err){
        console.error("Database error",err);
        res.json({"result":"err","message":err});
        return;
      }
      if(!results || results.length===0){
        res.json({"result":"err","message":"Invalid credentials"});
        return;
      }
      res.json({"result":"ok","data":results.insertId});
    }
  )
})

app.get("/rezervacije",function(req,res){
  let usr_id=req.query.usr_id;
  if(usr_id === undefined){
    res.json({"result":"err","message":"usr_id is required"});
    return;
  }
  conn.query(`SELECT rezervacije.rez_id,
             MIN(rul_termin) as pocinje,
             SUM(rezervacijeusluge.rul_broj_istih) as broj_usluga,
             SUM(rezervacijeusluge.rul_cena * rezervacijeusluge.rul_broj_istih) as ukupna_cena
      FROM rezervacije
      INNER JOIN rezervacijeusluge ON (rezervacije.rez_id=rezervacijeusluge.rez_id)
      WHERE rezervacije.usr_id=?
      AND rul_termin > NOW()
      GROUP BY rezervacije.rez_id
      ORDER BY MIN(rul_termin)`,[usr_id],function(err,result,fields){
    if(err){
      res.json({ "result":"err", "message":err});
      return;
    }
    res.json({"result":"ok","data":result});
  })
})

app.post('/recenzije', function(req, res){
  const usl_id=req.body.usl_id;
  const usr_id=req.body.usr_id; 
  const sadrzaj=req.body.rec_sadrzaj;
  const ocena=req.body.rec_ocena;

  conn.query('INSERT INTO recenzije (usl_id, usr_id, rec_sadrzaj,rec_ocena) VALUES (?,?,?,?)', [usl_id, usr_id, sadrzaj, ocena],function (err, result,fields){
      if (err) {
          res.json({ "result":"err", "message":err});
          return;
      }
      res.json({"result":"ok","data":result});
  });
});

app.get("/recenzije/:usl_id",function(req,res){
  const usl_id=req.params.usl_id;

  conn.query(`SELECT r.rec_id, r.rec_sadrzaj, r.rec_ocena, r.rec_datum, u.usr_ime
        FROM recenzije r
        JOIN users u ON r.usr_id = u.usr_id
        WHERE r.usl_id = ?
        ORDER BY r.rec_datum DESC`,[usl_id],function(err,result,fields){
    if(err){
      res.json({"result":"err","message":err});
      return;
    }
    res.json({"result":"ok","data":result});
  })
})

app.get(`/recenzijeBr/:usl_id`,function(req,res){
  const usl_id=req.params.usl_id;
  conn.query(`SELECT COUNT(*) AS broj_recenzija FROM recenzije WHERE usl_id = ?`,[usl_id],function(err,result,fields){
    if(err){
      res.json({"result":"err","message":err});
      return;
    }
    res.json({"result":"ok","data":result[0].broj_recenzija});
  })
})

app.post('/lajkovi', function(req, res){
  const usl_id=req.body.usl_id; 
  const usr_id=req.body.usr_id;

  conn.query(`INSERT INTO lajkovi (usl_id, usr_id, lajk)
    VALUES (?, ?, 1)
    ON DUPLICATE KEY UPDATE lajk=IF(lajk=1, 0, 1)`,[usl_id,usr_id],function(err,result,fields){
      if(err){
        res.json({"result":"err","message":result });
        return;
      }
      if (result.affectedRows === 1) {
        res.json({ "result": "ok", "action": "like","data":result });
      } else if (result.affectedRows === 2) {
        conn.query(`DELETE FROM lajkovi WHERE usl_id= ? AND usr_id= ?`, [usl_id, usr_id], (err, deleteResult) => {
          if (err) {
            res.json({"result":"err","message":"error during delete after duplicate key update"});
            return;
          }
          res.json({"result":"ok","action":"unlike","data":deleteResult});
        });
      }
    })
});
app.get(`/lajkovi/:usr_id`,function(req,res){
  const usr_id=req.params.usr_id;

  conn.query(`SELECT usl_id FROM lajkovi WHERE usr_id = ?`,[usr_id],function(err,result,fields){
    if(err){
      res.json({"result":"err","message":err});
      return;
    }
    res.json({"result":"ok","data":result});
  })
})

app.get(`/lajkoviBr/:usl_id`,function(req, res){
  const usl_id=req.params.usl_id;
  conn.query('SELECT COUNT(*) AS broj_lajkova FROM lajkovi WHERE usl_id = ? AND lajk=1',[usl_id],function(err,result,fields){
    if(err){
      res.json({"result":"err","message":err});
      return;
    }
    res.json({"result":"ok","data":result[0].broj_lajkova});
  })
});

app.post("/update/masaze", upload.single('file'),(req,res)=>{
  console.log('Request body:', req.body);
  console.log("/update,  file infoo",req.file);
  let id=req.body.id;
  let slika;
  if (req.file) {
    const inputPath = req.file.path;
    const webpPath = inputPath.replace(path.extname(inputPath), '.webp');
    convertToWebP(inputPath, webpPath, res);
    slika = webpPath.replace(/\\/g, '/');
  } else {
    slika = req.body.slika;
  }

  let naziv=req.body.naziv;
  let opis=req.body.opis;
  let cena=req.body.cena;
  let vremetrajanja=req.body.vremetrajanja;

  console.log('Podaci koji se salju:', { id, naziv, opis, cena, vremetrajanja, slika });

  conn.query(`UPDATE usluge
              SET usl_naziv=?, usl_opis=?, usl_vremetrajanja=?, usl_cena=?, usl_slika=? 
              WHERE usl_id = ?`,[naziv, opis,vremetrajanja,cena,slika,id ],function(err,result){
          if(err){
            res.json({"result":"err","message":"greska u bazi"});
            return;
          }
          res.json({"result":"ok","data":result});
          console.log("baza je promenjena",result);
  })
})


app.post("/insert/masaze", upload.single('file'),function(req,res){
  let slika = req.file ? req.file.path.replace(/\\/g, '/') : null;
  if (slika) {
    const inputPath = req.file.path;
    const webpPath = inputPath.replace(path.extname(inputPath), '.webp');
    convertToWebP(inputPath, webpPath, res);
    slika = webpPath;
  }

  let opis=req.body.opis;
  let cena=req.body.cena;
  let vremetrajanja=req.body.vremetrajanja;
  let naziv=req.body.naziv;

  if(!slika || !opis || !cena || !vremetrajanja || !naziv){
    res.json({"result":"err","message":"niste uneli sve podatke"});
    return;
  }

  conn.query(`INSERT INTO usluge (usl_naziv, usl_opis, usl_vremetrajanja, usl_cena, usl_slika) VALUES (?,?,?,?,?)`,[naziv,opis,vremetrajanja,cena,slika],function(err,result,fields){
    if(err){
      res.json({"result":"err","message":"greska prilikom ubacivanja u bazu"});
      return;
    }
    if(!result || result.length===0){
      res.json({"result":"err","message":"morate uneti podatke"});
      return;
    }
    res.json({"result":"ok","data":result});
  })
})

app.post("/delete/masaze",function(req,res){
  let id=req.body.id;
  if(id===undefined || id===null){
    res.json({"result":"err","message":"id is required"});
    return;
  }

  conn.query(`DELETE FROM usluge WHERE usl_id=?`,[id],function(err,result,fields){
    if(err){
      res.json({"result":"err","message":"something went wrong"});
      return;
    }
    res.json({"result":"ok","data":result});
    return;
  })
})

app.get("/buduce/usluge",function(req,res){
      conn.query(`SELECT 
        rezervacije.rez_id,
        MIN(rul_termin) AS pocinje,
        SUM(rezervacijeusluge.rul_broj_istih) AS broj_usluga,
        SUM(rezervacijeusluge.rul_cena * rezervacijeusluge.rul_broj_istih) AS ukupna_cena
    FROM 
        rezervacije
    INNER JOIN 
      rezervacijeusluge ON rezervacije.rez_id = rezervacijeusluge.rez_id
    WHERE 
      rul_termin > NOW()
    GROUP BY 
      rezervacije.rez_id
    ORDER BY 
      MIN(rul_termin)`,function(err,result,fields){
        if(err){
          res.json({"result":"err","message":"error with buduce/usluge"});
          return;
        }
        res.json({"result":"ok","data":result});
      })
})
app.get("/prosle/usluge",function(req,res){
      conn.query(`SELECT 
        rezervacije.rez_id,
        MIN(rul_termin) AS pocinje,
        SUM(rezervacijeusluge.rul_broj_istih) AS broj_usluga,
        SUM(rezervacijeusluge.rul_cena * rezervacijeusluge.rul_broj_istih) AS ukupna_cena
    FROM 
        rezervacije
    INNER JOIN 
      rezervacijeusluge ON rezervacije.rez_id = rezervacijeusluge.rez_id
    WHERE 
      rul_termin < NOW()
    GROUP BY 
      rezervacije.rez_id
    ORDER BY 
      MIN(rul_termin) DESC`,function(err,result,fields){
        if(err){
          res.json({"result":"err","message":"error with prosle/usluge"});
          return;
        }
        res.json({"result":"ok","data":result});
      })
})
app.post("/delete/buduceRez",function(req,res){
  let id=req.body.id;
  if(!id){
    res.json({"result":"err","message":"id is required"});
    return;
  }

  conn.query(`DELETE FROM rezervacijeusluge WHERE rez_id=?`,[id],function(err,result,fields){
    if(err){
      res.json({"result":"err","message":"something went wrong"});
      return;
    }
    res.json({"result":"ok","data":result});
    return;
  })
})


app.get("/services/masaze",function(req,res){
  conn.query(`SELECT usl_id, usl_naziv, usl_opis, usl_vremetrajanja, usl_cena, usl_slika FROM masazesql.usluge ORDER BY usl_id DESC`,function(err,results,fields){
    if(err){
      console.log("doslo je do greske pri ucitavanju svih masaza",err);
      res.json({"result":"err","message":"error with all massages"});
      return;
    }
    res.json({"result":"ok","data":results});
  })
})

app.post("/appointment", function(req, res) {
  let formattedStartTime = req.body.formattedStartTime;
  let formattedEndTime = req.body.formattedEndTime;
  let korpa = req.body.korpa;
  let usr = req.body.usr;
  let terapeut = req.body.terapeut;

  if (!formattedStartTime || !formattedEndTime || !korpa || !usr || !terapeut) {
    return res.json({"result": "err", "message": "Pogrešni podaci su poslati"});
  }

  // proveravam da li postoji masaza koja se preklapa
  conn.query(`
    SELECT * FROM rezervacijeusluge
    WHERE (rul_termin < ? AND rul_termin_kraj > ?)
    OR (rul_termin < ? AND rul_termin_kraj > ?)
    OR (rul_termin >= ? AND rul_termin_kraj <= ?)
    OR (rul_termin <= ? AND rul_termin_kraj >= ?)
  `, [formattedEndTime, formattedStartTime, formattedEndTime, formattedStartTime, formattedStartTime, formattedEndTime, formattedStartTime, formattedEndTime], function(err, existReservations) {
    if (err) {
      return res.json({"result": "err", "message": err});
    }

    if (existReservations.length > 0) {
      return res.json({"result": "err", "message": "Ovaj termin je zauzet"});
    }

    conn.beginTransaction(function(err) {
      if (err) {
        return res.json({"result": "err", "message": err});
      }

      // Pravljenje nove rezervacije
      conn.query(`
        INSERT INTO rezervacije (usr_id)
        VALUES (?)`,
        [usr], function(err, result) {
          if (err) {
            return conn.rollback(function() {
              res.json({"result": "err", "message": err});
            });
          }

          const rezId = result.insertId;
          let brojac = 0;
          let ukupanBroj = korpa.length;

          korpa.forEach(masaza => {
            conn.query(`
              INSERT INTO rezervacijeusluge (usl_id, rez_id, rul_cena, usr_id_terapeut, rul_termin, rul_termin_kraj, rul_broj_istih)
              VALUES (?, ?, ?, ?, ?, ?, 1)
              ON DUPLICATE KEY UPDATE rul_broj_istih = rul_broj_istih + 1`,
              [masaza.usl_id, rezId, masaza.usl_cena, terapeut, formattedStartTime, formattedEndTime], function(err) {
                if (err) {
                  return conn.rollback(function() {
                    res.json({"result": "err", "message": err});
                  });
                }

                brojac++;
                if (brojac === ukupanBroj) {
                  conn.commit(function(err) {
                    if (err) {
                      return conn.rollback(function() {
                        res.json({"result": "err", "message": err});
                      });
                    }
                    res.json({"result": "ok", "message": "Uspešno ste rezervisali vaš termin"});
                  });
                }
              });
          });
        });
    });
  });
});
  


app.listen(port, function() {
  console.log(`Server is running at http://localhost:${port}`);
});