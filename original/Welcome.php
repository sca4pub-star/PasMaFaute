<!DOCTYPE html>
<html>
<head>
    <title╰(◣_◢)╯
        
    </title>

    <style>
    
    
    
        .image-container {
            width: 100%;
            text-align: center; /* Center the images */
        }
        .random-image {
            width: 100%;
            cursor: pointer;
        }
        .image-title {
            text-align: center; /* Center the titles */
font-size: 70px;
margin-bottom: 900px;
        }
        

            
        
    
        .grayed-out {
            filter: grayscale(100%) blur(3px) drop-shadow(8px 8px 10px rgba(0, 0, 0, 0.5));
        }
      .thumbnail {
            width: 200px;
            height: auto;
            filter: blur(5px) grayscale(100%);
            transition: filter 0.5s;
            cursor: pointer;
        }
        .thumbnail:hover {
            filter: none;
        }
        body {
    background-image: url('Bck.jpg'); /* Adjust the path to your background image */
    background-size: 40%;
    /* Add other background styles if desired */
  }
    

        
    </style>
</head>



<audio id="carteAudio">
  <source src="carte.mp3" type="audio/mpeg">

</audio>

<body>

    <iframe src="Gallery.php" width=100% height=1640 ></iframe>


<h1 class="image-title"></h1>
    
    <div class="image-container">
        <?php
        // Define the folder path
        $folder = "IMAGES/";

        // Get all files in the folder
        $files = glob($folder . "*.{jpg,jpeg,png,gif}", GLOB_BRACE);

        // Shuffle the files array
        shuffle($files);

        // Select the first three images
        $selectedImages = array_slice($files, 0, 3);

        // Display the images
        foreach ($selectedImages as $image) {
            // Get the file name without extension
            $imageName = basename($image, "." . pathinfo($image, PATHINFO_EXTENSION));
            // Replace "IMAGES\" with empty string
            $imageName = str_replace("IMAGES\\", "", $imageName);
            echo '<img class="random-image" src="' . $image . '" onclick="replaceImage(this);" alt="' . $imageName . '">';
            echo '<h1 class="image-title">' . str_replace("IMAGES/", "", $folder) . $imageName . '</h1><br>';
        }
        ?>
    </div>

    <script>
    

        function replaceImage(imageElement) {
           
              if (!imageElement.classList.contains('grayed-out')) {
            imageElement.classList.add('grayed-out');

        } else {
var audio = document.getElementById("carteAudio"); audio.play();
            

imageElement.classList.remove('grayed-out');

            // Define the folder path
            var folder = "IMAGES/";

            // Get all files in the folder
            var files = <?php echo json_encode($files); ?>;

            // Remove the current image from the files array
            var currentIndex = files.indexOf(imageElement.src);
            if (currentIndex !== -1) {
                files.splice(currentIndex, 1);
            }

            // Select a random image from the remaining files
            var newImageSrc = files[Math.floor(Math.random() * files.length)];

            // Replace the source of the clicked image with the new image source
            imageElement.src = newImageSrc;

            // Update the h1 text below the image
            var imageName = newImageSrc.split("/").pop().split(".")[0];
            // Replace "IMAGES\" with empty string
            var title = folder + imageName;
            title = title.replace("IMAGES/", "");
            imageElement.nextElementSibling.innerHTML = title;
            
        }  
        }
    </script>
    
  
</body>
</html>
