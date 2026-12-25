let boxSize = 8;
let tableSize = boxSize + 2;

for (let y = 0; y < tableSize; y++) {
    const tableRow = document.createElement("tr");

    for (let x = 0; x < tableSize; x++) {
        const tableData = document.createElement("td");
        if (x == 0 || x == tableSize - 1 ||
            y == 0 || y == tableSize - 1 ) {
            tableData.className = "ray";
        }
        else {
            tableData.className = "cell";
        }
        tableData.innerHTML = " ";
        tableRow.appendChild(tableData);
    }
    
    document.getElementById("game").appendChild(tableRow);
}
