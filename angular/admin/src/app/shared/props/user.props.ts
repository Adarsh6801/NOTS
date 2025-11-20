export interface User {
  phone: Phone
  altPhone: AltPhone
  otp: Otp
  _id: string
  firstName: string
  lastName: string
  status: number
  email: string
  createdAt: string
  updatedAt: string
  image: string
}

export interface Phone {
  code: string
  number: number
}

export interface AltPhone {
  altcode: string
  altnumber: number
}

export interface Otp {
  otpVerfied: number
}


export interface Address {
  _id: string
  userId: string
  firstName: string
  lastName: string
  pincode: number
  locality: string
  addressArea: string
  city: string
  state: string
  mobNumber: Phone
  createdAt: string
  updatedAt: string
}


export interface OrdersList {
  _id: string
  orderId: string
  status: number
  createdAt: string
  seriesModelName: string
  name: string
  modelImage: string
  evaluatedValue:number
}
