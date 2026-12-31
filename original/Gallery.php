<!DOCTYPE html>
<html>
<head>
    <title>Image Gallery</title>
    <style>
        .thumbnail {
            width: auto;
            height:520px;
            filter: grayscale(35%);
            transition: filter 0.5s;
            cursor: pointer;
        }
        .thumbnail:hover {
            filter: none;
        }
  body {
    background-image: url('Background.png'); /* Adjust the path to your background image */
    background-size: cover;
    /* Add other background styles if desired */
  }
     

 </style>
 


</head>



        
<body>


<center><p>
    
<?php
function getRandomFiles($directory, $count = 3) {
    // Get all files from the specified directory
    $files = array_diff(scandir($directory), array('..', '.'));

    // If there are fewer files than the count, adjust the count
    if (count($files) < $count) {
        $count = count($files);
    }

    // Shuffle the files array and pick the first $count files
    shuffle($files);
    $randomFiles = array_slice($files, 0, $count);

    // Assign the files to variables
    $file1 = isset($randomFiles[0]) ? $randomFiles[0] : null;
    $file2 = isset($randomFiles[1]) ? $randomFiles[1] : null;
    $file3 = isset($randomFiles[2]) ? $randomFiles[2] : null;

    return array($file1, $file2, $file3);
}

// Define the directory containing the files
$directory = 'COINS';

// Get three random files from the directory
list($file1, $file2, $file3) = getRandomFiles($directory);

// Output the results



echo "<img src = COINS/$file1 class=thumbnail onclick=leSon(this,1)><br>";



echo "<img src = COINS/$file2 class=thumbnail onclick=leSon(this,2)><br>";




echo "<img src = COINS/$file3 class=thumbnail onclick=leSon(this,3)>";

?>

 
</center>


<audio id="bellAudio1">
  <source src="SONS/Cri1.mp3" type="audio/mpeg">
  Your browser does not support the audio element.
</audio>
<audio id="bellAudio2">
  <source src="SONS/Cri2.mp3" type="audio/mpeg">
  Your browser does not support the audio element.
</audio>
<audio id="bellAudio3">
  <source src= "SONS/Cri3.mp3" type="audio/mpeg">
  Your browser does not support the audio element.
</audio>
<script>


function getRandomFiles($directory, $count = 3) {
    // Get all files from the specified directory
    $files = array_diff(scandir($directory), array('..', '.'));

    // If there are fewer files than the count, adjust the count
    if (count($files) < $count) {
        $count = count($files);
    }

    // Shuffle the files array and pick the first $count files
    shuffle($files);
    $randomFiles = array_slice($files, 0, $count);

    // Assign the files to variables
    $file1 = isset($randomFiles[0]) ? $randomFiles[0] : null;
    $file2 = isset($randomFiles[1]) ? $randomFiles[1] : null;
    $file3 = isset($randomFiles[2]) ? $randomFiles[2] : null;

    return $file1;
}


function leSon(theImage,leNum) {
    
 if (leNum==1){
  var audio = document.getElementById("bellAudio1");
  audio.play();}
 if(leNum==2){
  var audio = document.getElementById("bellAudio2");
  audio.play();}
  
 if (leNum==3){
  var audio = document.getElementById("bellAudio3");
  audio.play();}
theImage.style.filter='blur(5px) grayscale(100%)';
}
</script>

</body>
</html>
