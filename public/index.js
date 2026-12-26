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

let rayCount = 0;

const boxSize = 8;
function withinBox(x, y) {
    return x >= 0 && x < boxSize && y >= 0 && y < boxSize;
}

function sendRay(startX, startY) {
    let x = startX;
    let y = startY;
    let moveX = 0;
    let moveY = 0;

    if (startX == -1) moveX = 1;
    else if (startX == boxSize) moveX = -1;

    if (startY == -1) moveY = 1;
    else if (startY == boxSize) moveY = -1;
            
    let hit = false;
    do {
        let tempX = x + moveX;
        let tempY = y + moveY;

        if (balls.has(cellToKey(tempX, tempY))) {
            hit = true;
        }
        else if (balls.has(cellToKey(tempX + moveY, tempY + moveX))) {
            let temp = moveX;
            moveX = moveY;
            moveY = temp;
            
            moveX *= -1;
            moveY *= -1;
        }
        else if (balls.has(cellToKey(tempX - moveY, tempY - moveX))) {
            let temp = moveX;
            moveX = moveY;
            moveY = temp;
        }
        else {
            x = tempX;
            y = tempY;
        }
    } while (!hit && withinBox(x, y));

    rayCount++;

    let startKey = cellToKey(startX, startY);
    let endKey = cellToKey(x, y);
    let start = document.getElementById(startKey);
    let end = document.getElementById(endKey);

    if (hit) {
        start.innerHTML = "H";
    }
    else if (startKey == endKey) {
        start.innerHTML = "F";
    }
    else {
        start.innerHTML = rayCount;
        end.innerHTML = rayCount;
    }
}

function toggleBall(x, y) {
    console.log("Toggling ball: ", x, y);
}

const date = new Date().toLocaleDateString();

const balls = new Set();
const seeds = [{x: 'blue',  y: 'green' },
               {x: 'red',   y: 'orange'},
               {x: 'pink',  y: 'purple'},
               {x: 'black', y: 'gray'  }];

// Gen ball positions
for (const seed of seeds) {
    let key = getBallKey(date, seed.x, seed.y);

    // In case of overlap
    let i = 0;
    while(balls.has(key)) {
        key = getBallKey(date + i.toString(), seed.x, seed.y);
        i++;
    }
        
    balls.add(key);
}

// Make table
for (let y = -1; y < boxSize + 1; y++) {
    const tableRow = document.createElement("tr");

    for (let x = -1; x < boxSize + 1; x++) {
        const tableData = document.createElement("td");
        tableData.innerHTML = " ";
        tableData.id = cellToKey(x, y);

        if (x == -1      && (y == -1 || y == boxSize) ||
            x == boxSize && (y == -1 || y == boxSize)) {
            tableData.className = "hidden";
        }
        else if (!withinBox(x, y)) {
            tableData.className = "ray";
            tableData.addEventListener("click", function(){ sendRay(x, y); });
        }
        else {
            // TEMP
            if (balls.has(cellToKey(x, y))) {
                tableData.innerHTML = "O";
            }
            // ENDTEMP
            tableData.className = "cell";
            tableData.addEventListener("click", function(){ toggleBall(x, y); });
        }

        tableRow.appendChild(tableData);
    }
    
    document.getElementById("game").appendChild(tableRow);
}
