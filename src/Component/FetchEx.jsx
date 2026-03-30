import React, { useState } from 'react';
import { createPost } from '../Services/PostServices';
function FetchEx() {
    const [posts, setpost] = useState([]);

    const fetchData = async () => {
    // try {
    //     const response = await fetch("https://jsonplaceholder.typicode.com/posts");
    //     const data = await response.json();

    //     console.log("data", data);

    //     setpost(data); // ✅ correct
    // } catch (error) {
    //     console.log(error);
    // }

    // try {
    //  const response =    await axios.get("https://jsonplaceholder.typicode.com/posts")
    //     console.log("axios data", response.data);
    //     setpost(response.data);
    // } catch (error) {
        
    // }
//     try {
//     const post = await getPost();
//     setpost(post); // ✅ correct
//     console.log(post)
// } catch (error) {
//     console.log(error);
// }

try {
    const post1 = await createPost({
        title: "foo",
        body: "bar",
        userId: 1,
    });
    setpost([...posts, post1]); // ✅ correct

    console.log(post1); // ✅ data milega
    alert("post created successfully");

} catch (error) {
    console.log(error);
}
    }
   const getData = async () => {
    // try {
    //     const response = await fetch("https://jsonplaceholder.typicode.com/posts");
    //     const data = await response.json();
    //     console.log("get data", data);
    // } catch (error) {
    //     console.log("Error:", error);
    // }
}
    
    return (
        <div>
            <button onClick={fetchData} className="bg-amber-300 py-2 px-4 rounded-md mt-3">
                Fetch Data
            </button>
             <div>
                    <p>
                        post size is {posts?.length}
                    </p>
                </div>
            <div>
                <button onClick={getData} className="bg-amber-300 py-2 px-4 rounded-md mt-3">
                    get Data
                </button>
               
            </div>
        </div>



    )
}

export default FetchEx
