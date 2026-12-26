// Thanks to [[https://www.xjavascript.com/blog/javascript-generate-unique-number-based-on-string/#sdbm-hash-optimized-for-distribution]] for this function
function sdbmHash(str) {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = str.charCodeAt(i) + (hash << 6) + (hash << 16) - hash; 
  }
  return hash >>> 0;
}

function cellToKey(x, y) {
    return x.toString() + y.toString();
}

function getBallKey(seed, seedX, seedY) {
    return cellToKey(sdbmHash(seed + seedX) % 8,
                     sdbmHash(seed + seedY) % 8
    );
}

function withinBox(x, y) {
    return x >= 0 && x < boxSize && y >= 0 && y < boxSize;
}

function sendRay(startX, startY) {
    let startKey = cellToKey(startX, startY);
    let start = document.getElementById(startKey);

    if (start.innerHTML != "-") return;

    raysUsed++;
    raysUsedElement.innerHTML = "Rays used: " + raysUsed;
    
    let moveX = 0;
    let moveY = 0;

    if (startX == -1) moveX = 1;
    else if (startX == boxSize) moveX = -1;

    if (startY == -1) moveY = 1;
    else if (startY == boxSize) moveY = -1;

    let x = startX;
    let y = startY;
    let hit = false;
    
    do {
        let tempX = x + moveX;
        let tempY = y + moveY;

        if (atoms.has(cellToKey(tempX, tempY))) {
            hit = true;
        }
        else if (atoms.has(cellToKey(tempX + moveY, tempY + moveX))) {
            let temp = moveX;
            moveX = moveY;
            moveY = temp;
            
            moveX *= -1;
            moveY *= -1;
        }
        else if (atoms.has(cellToKey(tempX - moveY, tempY - moveX))) {
            let temp = moveX;
            moveX = moveY;
            moveY = temp;
        }
        else {
            x = tempX;
            y = tempY;
        }
    } while (!hit && withinBox(x, y));

    let endKey = cellToKey(x, y);
    let end = document.getElementById(endKey);

    if (hit) {
        start.innerHTML = "H";
        start.classList.add('hit');
    }
    else if (startKey == endKey) {
        start.innerHTML = "R";
        start.classList.add("reflection");
    }
    else {
        nextRay++;        

        start.innerHTML = nextRay;
        end.innerHTML = nextRay;
    }
}

function toggleBall(x, y) {
    const key = cellToKey(x, y);

    
    if (guesses.has(key)) {
        guesses.delete(key);
    }
    else if (guesses.size < 4) {
        guesses.add(key);
    }
    else return;

    document.getElementById(key).classList.toggle('selected');
    console.log("Toggling ball: ", x, y);
}

function openConfirm() {
    dialog.showModal();
}

function closeConfirm() {
    dialog.close();
}

function submitGuess() {
    dialog.close();
    document.getElementById("submit").innerHTML = "Submitted!";
    document.getElementById("submit").disabled = true;

    let success = true;
    for (const key of atoms) {
        if (guesses.has(key)) {
            document.getElementById(key).classList.remove("selected");
            document.getElementById(key).classList.add("correct");
            guesses.delete(key);
        }
        else {
            success = false;
            document.getElementById(key).classList.add("missed");
        }
    }

    for (const key of guesses) {
        success = false;
        document.getElementById(key).classList.remove("selected");
        document.getElementById(key).classList.add("incorrect");
    }

    document.getElementById("game").style.pointerEvents = "none";

    if (success) {
        document.getElementById("complete").classList.add("success");
        document.getElementById("complete").innerHTML = "Success!";
    }
    else {
        document.getElementById("complete").classList.add("fail");
        document.getElementById("complete").innerHTML = "Try again tomorrow.";
    }
}

const dialog = document.getElementById("submitDialog");
const raysUsedElement = document.getElementById("rays");
const date = new Date().toLocaleDateString();
const boxSize = 8;
const atoms = new Set();
const guesses = new Set();
const seeds = [{x: 'blue',  y: 'green' },
               {x: 'red',   y: 'orange'},
               {x: 'pink',  y: 'purple'},
               {x: 'black', y: 'gray'  }];

let raysUsed = 0;
let nextRay = 0;

// Gen ball positions
for (const seed of seeds) {
    let key = getBallKey(date, seed.x, seed.y);

    // In case of overlap
    let i = 0;
    while(atoms.has(key)) {
        key = getBallKey(date + i.toString(), seed.x, seed.y);
        i++;
    }
        
    atoms.add(key);
}

document.getElementById("date").innerHTML = date;

// Make table
for (let y = -1; y < boxSize + 1; y++) {
    const tableRow = document.createElement("tr");

    for (let x = -1; x < boxSize + 1; x++) {
        const tableData = document.createElement("td");
        tableData.id = cellToKey(x, y);

        if (x == -1      && (y == -1 || y == boxSize) ||
            x == boxSize && (y == -1 || y == boxSize)) {
            tableData.className = "hidden";
        }
        else if (!withinBox(x, y)) {
            tableData.innerHTML = "-";
            tableData.className = "ray";
            tableData.addEventListener("click", function(){ sendRay(x, y); });
        }
        else {
            tableData.className = "cell";
            tableData.addEventListener("click", function(){ toggleBall(x, y); });
        }

        tableRow.appendChild(tableData);
    }
    
    document.getElementById("game").appendChild(tableRow);
}
