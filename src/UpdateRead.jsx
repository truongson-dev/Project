import React, {useState} from "react";
import app from "../firebaseConfig";
import { getDatabase, ref, get } from "firebase/database";
import { Navigate, useNavigate } from "react-router-dom";
function UpdateRead() {
    let[inputData, setInputData] = useState([]);
    const navigate = useNavigate();

    const fetData = async () => {
        const db = getDatabase(app)
        const Doc = ref(db,"sang/vui")
        
        const snapshot = await get(Doc)
        if(snapshot.exists()) {
            const myData = snapshot.val();
            const temporaryArray = Object.keys(myData).map(myFieldId => {
                return {
                    ...myData[myFieldId], 
                    FieldId: myFieldId
                } 
            })
            setInputData(temporaryArray)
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
                        {item.name}:{item.FieldId}
                    </li>
                ))}
            </ul>
            <button onClick={ () => navigate("/write")}>Go Write</button>
            <button onClick={ () => navigate("/read")}>Go read</button>
        </div>
    )
}

export default UpdateRead;