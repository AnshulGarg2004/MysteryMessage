import {Font, Head, Heading, Html, Preview, Row, Section, Text} from '@react-email/components'

interface VerificationEmailProps {
    username : string,
    otp : string
}

export default function verifyEmail ({username, otp} : VerificationEmailProps)  {
    return (
        <Html lang='en' dir='ltr'>
            <Head>
                <title>Verification Code</title>
                <Font
                fontFamily='Roboto'
                fallbackFontFamily='Verdana'
                />
            </Head>
            <Preview>Here&apos;s your Verification code: {otp}</Preview>
            <Section>
                <Row> 
                    <Heading as='h1'>Hello Mr. {username}, </Heading>
                </Row>
                <Row>
                    <Text>
                    Thanks for registering with Mystery Message. Please use the following verification code to complete your registration.
                </Text>
                </Row>
                <Row>
                    <Text style={{fontSize: '24px', fontWeight: 'bold', color: '#000'}}> {otp} </Text>
                </Row>
                <Row>
                    <Text> If you did not request this code. Please ignore this mail </Text>
                </Row>
            </Section>
        </Html>
    )
}