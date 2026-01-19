import React, {useState} from "react";
import app from "../firebaseConfig";
import { getDatabase, ref, get } from "firebase/database";

function Read() {
    let[inputData, setInputData] = useState([]);
    const fetData = async () => {
        const db = getDatabase(app)
        const Doc = ref(db,"sang/vui")

        const snapshot = await get(Doc)
        if(snapshot.exists()) {
            setInputData(Object.values(snapshot.val()))
        }else {
            console.error("error")
        }
    }

    return (
        <div>
            <button onClick={fetData}>Display</button>
            <ul>
                {inputData.map((item, index) => (
                    <li key={index}>
                        {item.name}
                    </li>
                ))}
            </ul>
        </div>
    )
}

export default Read;