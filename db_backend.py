from sqlite3 import Cursor
import dbs_connector as ds
from mysql.connector import Error

def create_server_connection(host_name, user_name, user_password):
    try:
        connection = ds.mysql.connector.connect(
            host=host_name,
            user=user_name,
            password=user_password
        )
        print("Connected to MySQL Server")
        return connection
    except Error as e:
        print(f"The error '{e}' occurred")

def execute_query(connection, query):
    Cursor = connection.cursor()
    try:
        
        Cursor.execute(query)
        connection.commit()
        print("Query Executed ...")
    except Error as e:
        print(f"The error '{e}' occured...")


def show_db(connection):
    Cursor = connection.cursor()
    try:
        Cursor.execute("show databases;")
        result = Cursor.fetchall()
        print(result)
        for rs in result:
            print(f"- {rs[0]}")
    except Error as e:
        print(f"The error '{e}' occured...")


def use_db(connection, dn):
    Cursor = connection.cursor()
    try:
        Cursor.execute(f"use {dn}; ")
        connection.commit()
        print("Database Selected ...")
    except Error as e:
        print(f"The database {dn} not found...")

def create_db(connection, dn):
    Cursor = connection.cursor()
    try:
        Cursor.execute(f"Create database {dn};" and f"use {dn}; ")
        connection.commit()
        print("Database Created ...")
    except Error as e:
        Cursor.execute(f"use {dn}; ")
        connection.commit()
        print(f"The database {dn} already exists and in use...")


h = "localhost"
n = "root"
p = "1234"


connection = create_server_connection(h, n, p)


while True:
    print("1 : Show Database")
    print("2 : create table...")
    print("3 : drop table...")
    print("4 : exit")
    a=int(input("enter your choice :: "))
    match(a):
        case 1:
            show_db(connection)

            print("1 : Use Database ")
            print("2 : Create Database and use")
            a=int(input("enter your choice :: "))
            if(a==1):
                dn = input("Enter the database name you want to use: ")
                use_db(connection, dn)
            elif(a==2):
                dn = input("Enter the database name you want to use: ")
                create_db(connection, dn)
            else:
                print("enter valid choice")

        case 2:
            create = """create table user (uid int, name varchar(50));""" 
            execute_query(connection,create)

        case 3:
            drop =  "drop table user;"
            execute_query(connection,drop)
        
        case 4:
            print("Exiting...")
            break

        case _:
            print ("enter valid choice")