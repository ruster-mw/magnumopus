<table style="border: 1px solid black;">
 
<?php
 
$serwer = 'localhost';
$user = 'root';
$pass = '';
$baza = 'nauka_skoki_narciarskie2022';
 
mysqli_report(MYSQLI_REPORT_OFF);$db = @new mysqli($serwer, $user, $pass, $baza);
if ($db->connect_error) {
    die('Błąd połączenia: ' . $db->connect_error);
} else {
    $Id_kr = !empty($_POST['Id_kr']) ? htmlspecialchars(trim($_POST['Id_kr'])) : false;
    $Nazwa = !empty($_POST['Nazwa']) ? htmlspecialchars(trim($_POST['Nazwa'])) : false;
    $Stolica = !empty($_POST['Stolica']) ? htmlspecialchars(trim($_POST['Stolica'])) : false;
    $Powierzchnia = !empty($_POST['Powierzchnia']) ? htmlspecialchars(trim($_POST['Powierzchnia'])) : false;
 
    if (isset($_POST['add'])) {
        if ($Id_kr && $Nazwa && $Stolica && $Powierzchnia) {
           
            $sql = "INSERT INTO `Kraje`(`Id_kr`, `Nazwa`,`Stolica`,`Powierzchnia`) VALUES (?, ?, ?, ?)";
            $stmt = $db->prepare($sql);
           
            $stmt->bind_param("issi", $Id_kr, $Nazwa, $Stolica, $Powierzchnia);
 
           
            $stmt->execute();
         
 
            if ($stmt->affected_rows != 0) echo "Dodano do bazy.";
            else echo "Nie dodano wiersza";
        } else {
            echo "Uzupełnij wszystkie pola";
        }
    } elseif (isset($_POST['search'])) {
        if ($Id_kr || $Nazwa || $Stolica || $Powierzchnia) {
            $sql = "SELECT * FROM `Kraje` WHERE 1";
           
            $b_data_types = '';
            $b_values = array();
            if (!empty($Id_kr)) {
                $sql .= " && Id_kr=?";
                $b_data_types .= 'i';
                array_push($b_values, $Id_kr);
            }
            if (!empty($Nazwa)) {
                $sql .= " && Nazwa=?";
                $b_data_types .= 's';
                array_push($b_values, $Nazwa);
            }
            if (!empty($Stolica)) {
                $sql .= " && Stolica=?";
                $b_data_types .= 's';
                array_push($b_values, $Stolica);
            }
            if (!empty($Powierzchnia)) {
                $sql .= " && Powierzchnia=?";
                $b_data_types .= 'i';
                array_push($b_values, $Powierzchnia);
            }
           
            $stmt = $db->prepare($sql);
            $stmt->bind_param($b_data_types, ...$b_values);
            $stmt->execute();
            $wynik = $stmt->get_result();
            foreach ($wynik as $row) {
                echo "<tr>";
                echo "<td>{$row['Id_kr']}</td>";
                echo "<td>{$row['Nazwa']}</td>";
                echo "<td>{$row['Stolica']}</td>";
                echo "<td>{$row['Powierzchnia']}</td>";
                echo "</tr>";
            }
        } else {
            echo "Wypełnij przynajmniej jedno pole";
        }
    } elseif (isset($_POST['all'])) {
        $sql = "SELECT * FROM `Kraje`";
        $stmt = $db->prepare($sql);
        $stmt->execute();
        $wynik = $stmt->get_result();
        foreach ($wynik as $row) {
            echo "<tr>";
            echo "<td>{$row['Id_kr']}</td>";
            echo "<td>{$row['Nazwa']}</td>";
            echo "<td>{$row['Stolica']}</td>";
            echo "<td>{$row['Powierzchnia']}</td>";
            echo "</tr>";
        }
    } elseif (isset($_POST['delete'])) {
         if ($Id_kr) {          
            $sql = "DELETE FROM `Kraje` WHERE Id_kr= ?";
            $stmt = $db->prepare($sql);            
            $stmt->bind_param("i", $Id_kr);            
            $stmt->execute();        
            if ($stmt->affected_rows != 0) echo "usunieto";
            else echo "Nie usunieto";
        } else {
            echo "podaj id_kr";
        }
    }
    else {
        echo "Prześlij formularz.";
    }
}
 
$db->close();
?>
</table>
<form action="" method="POST">
    Id_kr <input type="number" name="Id_kr">
    Nazwa <input type="text" name="Nazwa">
    Stolica <input type="text" name="Stolica">
    Powierzchnia <input type="text" name="Powierzchnia">
    <input type="submit" name="add" value="Dodaj">
    <input type="submit" name="all" value="Wyświetl wszystko">
    <input type="submit" name="search" value="Wyszukaj">
    <input type="submit" name="delete" value="usun">
</form>
<style>
    table{
        border-collapse:collapse;
    }
    td{
        border: 1px solid black;
        padding: 5px;
    }
</style>
   /* 
        cookie - users data client side stores less important data (data for preferences), has a time limit
        session - users data server side stores data e.g. who is logged in, stops when browser is closed 
    */
        // session_start();
        // setcookie("name", "value",time() + 86400);
        // setcookie("name", "value",time() - 1 );// remove cookie
        // $_SESSION['username'] = $username;
        // // need to star session_start() so it remebers the data
        // if (isset($_SESSION['username'])){
        //     include('something.php');
        // } else {
        //     include('somethingelse.php');
        // }